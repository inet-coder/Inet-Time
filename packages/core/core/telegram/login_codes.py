"""Kirish kodini akkauntning o'z (allaqachon faol) sessiyasi orqali o'qish.

Vaziyat: foydalanuvchining Telegram akkaunti bizda allaqachon ulangan (sessiya faol), lekin akkaunt egasining
jismoniy SIM-kartasi (raqami) o'chib qolgan — endi u raqamga SMS kelmaydi. Shunga qaramay, agar u raqam bilan
yangi qurilmada/ilovada kirishga urinilsa, Telegram kodni SMS bilan BIR QATORDA akkauntning o'zidagi rasmiy
«Telegram» xizmat chatiga (foydalanuvchi id 777000) ham yuboradi — bu xabar bizning (allaqachon avtorizatsiya
qilingan) sessiyamizdan oddiy xabar sifatida o'qiladi. Shu orqali egasi SIM-kartasiz ham kodni oladi.

Faqat shu rasmiy xizmat chatidan o'qiydi — boshqa hech qanday chat yoki shaxsiy xabarlarga tegilmaydi.

Ishonchlilik: tarmoq uzilishi (vaqtinchalik) bilan sessiya haqiqatan tugatilganini (o'lgan) ajratamiz —
vaqtinchalik xato bo'lsa bir necha marta qayta urinamiz, sessiya rostdan o'lgan bo'lsagina SessionDeadError
qaytaramiz (chaqiruvchi akkauntni EXPIRED deb belgilaydi)."""

import asyncio
import datetime
import logging
import re

from telethon import TelegramClient
from telethon.errors import UnauthorizedError
from telethon.sessions import StringSession

from core.settings import settings
from core.telegram.errors import SessionDeadError, is_retryable

logger = logging.getLogger(__name__)

OFFICIAL_SERVICE_ID = 777000  # Telegram'ning rasmiy xizmat xabarlari akkaunti (hamma foydalanuvchida bor)
_CODE_RE = re.compile(r"\b(\d{5,7})\b")
MAX_AGE_MINUTES = 20
SCAN_LIMIT = 10
_CONNECT_ATTEMPTS = 3  # vaqtinchalik tarmoq/timeout xatosida shuncha marta qayta urinamiz


class LoginCodeError(Exception):
    """Kutilgan, adminga ko'rsatsa bo'ladigan holat (masalan kod hali kelmagan) — sessiya TIRIK."""


def _client(session_string: str) -> TelegramClient:
    return TelegramClient(
        StringSession(session_string),
        settings.telegram_api_id,
        settings.telegram_api_hash,
        # Qisqa ulanish yangilanishlarni (updates) olmasin — aks holda ular listener'ga yetib bormaydi
        # (bitta sessiya ikki ulanishda bo'lsa, Telegram ularni faqat bittasiga yuboradi).
        receive_updates=False,
    )


async def _service_peer(client: TelegramClient):
    try:
        return await client.get_entity(OFFICIAL_SERVICE_ID)
    except ValueError:
        pass
    async for d in client.iter_dialogs():
        if d.id == OFFICIAL_SERVICE_ID:
            return d.entity
    return None


async def _read_code(client: TelegramClient, max_age_minutes: int) -> dict:
    # is_user_authorized() faqat lokal holatni emas, Telegram'dan tasdiq ham oladi (GetState). False bo'lsa —
    # sessiya o'lgan. get_me() bilan yana bir bor haqiqatan so'rov o'tishini tasdiqlaymiz (yolg'on «o'lgan» bo'lmasin).
    if not await client.is_user_authorized():
        raise SessionDeadError("sessiya Telegram'da tugatilgan")
    if await client.get_me() is None:
        raise SessionDeadError("sessiya Telegram'da tugatilgan")
    peer = await _service_peer(client)
    if peer is None:
        raise LoginCodeError("Telegram xizmat chati topilmadi")
    cutoff = datetime.datetime.now(datetime.timezone.utc) - datetime.timedelta(minutes=max_age_minutes)
    async for m in client.iter_messages(peer, limit=SCAN_LIMIT):
        if not m.date or m.date < cutoff:
            break
        match = _CODE_RE.search(m.message or "")
        if match:
            return {"code": match.group(1), "text": (m.message or "")[:300], "date": m.date.isoformat()}
    raise LoginCodeError(f"So'nggi {max_age_minutes} daqiqada kod kelmagan — avval shu raqamga kirishga urinib, kod so'ralsin")


async def fetch_login_code(session_string: str, *, max_age_minutes: int = MAX_AGE_MINUTES) -> dict:
    """{"code", "text", "date"} — eng so'nggi kod.

    LoginCodeError — kod topilmadi, lekin sessiya tirik (adminga ko'rsatiladi).
    SessionDeadError — sessiya Telegram'da tugatilgan (chaqiruvchi akkauntni EXPIRED qiladi).
    Vaqtinchalik tarmoq xatosi bo'lsa qayta urinadi; faqat haqiqiy avtorizatsiya yo'qligida «o'lgan» deb aytadi."""
    client = _client(session_string)
    last_transient: BaseException | None = None
    try:
        for attempt in range(1, _CONNECT_ATTEMPTS + 1):
            try:
                if not client.is_connected():
                    await client.connect()
                return await _read_code(client, max_age_minutes)
            except (SessionDeadError, LoginCodeError):
                raise
            except UnauthorizedError as exc:  # 401 — sessiya aniq o'lgan
                raise SessionDeadError("sessiya Telegram'da tugatilgan") from exc
            except Exception as exc:  # noqa: BLE001 — tarmoq/timeout/server 5xx: vaqtinchalik bo'lsa qayta urinamiz
                if not is_retryable(exc) or attempt == _CONNECT_ATTEMPTS:
                    raise
                last_transient = exc
                logger.info("login-kod urinish %s muvaffaqiyatsiz (vaqtinchalik): %s", attempt, exc)
                try:
                    await client.disconnect()
                except Exception:  # noqa: BLE001
                    pass
                await asyncio.sleep(1.5 * attempt)
        if last_transient is not None:  # pragma: no cover — sikl yuqorida qaytaradi
            raise last_transient
        raise LoginCodeError("Kodni o'qib bo'lmadi")  # pragma: no cover
    finally:
        if client.is_connected():
            await client.disconnect()
