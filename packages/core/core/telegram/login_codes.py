"""Kirish kodini akkauntning o'z (allaqachon faol) sessiyasi orqali o'qish.

Vaziyat: foydalanuvchining Telegram akkaunti bizda allaqachon ulangan (sessiya faol), lekin akkaunt egasining
jismoniy SIM-kartasi (raqami) o'chib qolgan — endi u raqamga SMS kelmaydi. Shunga qaramay, agar u raqam bilan
yangi qurilmada/ilovada kirishga urinilsa, Telegram kodni SMS bilan BIR QATORDA akkauntning o'zidagi rasmiy
«Telegram» xizmat chatiga (foydalanuvchi id 777000) ham yuboradi — bu xabar bizning (allaqachon avtorizatsiya
qilingan) sessiyamizdan oddiy xabar sifatida o'qiladi. Shu orqali egasi SIM-kartasiz ham kodni oladi.

Faqat shu rasmiy xizmat chatidan o'qiydi — boshqa hech qanday chat yoki shaxsiy xabarlarga tegilmaydi."""

import datetime
import re

from telethon import TelegramClient
from telethon.sessions import StringSession

from core.settings import settings

OFFICIAL_SERVICE_ID = 777000  # Telegram'ning rasmiy xizmat xabarlari akkaunti (hamma foydalanuvchida bor)
_CODE_RE = re.compile(r"\b(\d{5,7})\b")
MAX_AGE_MINUTES = 20
SCAN_LIMIT = 10


class LoginCodeError(Exception):
    """Foydalanuvchiga (adminga) ko'rsatsa bo'ladigan xato."""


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


async def fetch_login_code(session_string: str, *, max_age_minutes: int = MAX_AGE_MINUTES) -> dict:
    """{"code", "text", "date"} — eng so'nggi kod. Topilmasa LoginCodeError."""
    client = _client(session_string)
    await client.connect()
    try:
        if not await client.is_user_authorized():
            raise LoginCodeError("Akkaunt sessiyasi faol emas (chiqib ketilgan)")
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
    finally:
        if client.is_connected():
            await client.disconnect()
