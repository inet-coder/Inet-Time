import { tg } from "./tg";
import type { AppDoc, SubmitPayload } from "./webapp/types";

export type Flags = Record<string, number | boolean>;

export type Plan = {
  code: string;
  name: string;
  price: number;
  final_price: number;
  discount_percent: number;
  discount_until: string | null;
  duration_days: number;
  flags: Flags;
  badge: string | null;
  description: string | null;
};

export type Feature = { key: string; title: string; service: string };
export type LimitMeta = { key: string; title: string; min: number; max: number };

export type CatalogService = {
  code: string;
  kind: "template" | "online" | "playlist" | "schedule" | "emoji" | "photo" | "ai_reply" | "stories" | "birthday" | "presence";
  field: string;
  title: string;
  icon: string;
  desc: string;
  flag: string | null;
  default?: string;
  presets?: string[];
  intervals?: number[];
  packs?: { code: string; title: string; items: string[] }[];
  unlocked: boolean;
};

export type Action = { field: string; template: string; at_time: string | null };

export type ActiveService = {
  id: number;
  service_code: string;
  status: "ACTIVE" | "STARTING" | "ERROR";
  field: string;
  template: string;
  selection_strategy: "NONE" | "SEQUENTIAL" | "RANDOM" | "BY_TIME";
  interval_seconds: number | null;
  error_message: string | null;
  actions: Action[];
  preview: { field: string; current: string; next: string | null; next_at: string | null };
};

export type Account = { id: number; username: string | null; first_name: string | null; status: string; is_premium: boolean };

export type State = {
  user: { id: number; balance: number; is_banned: boolean; referral_code: string };
  plan: { code: string; name: string; expires_at: string | null; flags: Flags };
  usage: { accounts: number; automations: number };
  plans: Plan[];
  free_plan: Plan;
  features: Feature[];
  is_admin: boolean;
  catalog: CatalogService[];
  variables: { key: string; label: string }[];
  limits: Record<string, number>;
  timezone: string;
  payment_instructions: string;
  bot_username: string | null;
  accounts: Account[];
  account: Account | null;
  services?: ActiveService[];
  originals?: Record<string, string | null>;
  ai_reply?: { enabled: boolean };
};

export type AISettings = { enabled: boolean; preset: string; style: string; only_when_away: boolean; signature: boolean };

export type AIState = {
  available: boolean;
  unlocked: boolean;
  daily_limit: number;
  used_today: number;
  presets: { code: string; title: string; desc: string }[];
  max_style_len: number;
  settings: AISettings;
};

export type StoryItem = {
  id: number;
  date: number;
  expire_date: number;
  kind: "photo" | "video" | "other";
  protected: boolean;
  caption: string;
  thumb: string | null;
};

export type BirthdayState = {
  birthday: string | null;
  day: number | null;
  month: number | null;
  year: number | null;
  templates: { template: string; preview: string | null; error?: string }[];
};

export type ReferralState = {
  enabled: boolean;
  mode: "start" | "account";
  code: string;
  qualified: number;
  pending: number;
  bonus_per_referral: number;
  friend_reward: { plan_name: string; days: number };
  milestones: (Milestone & { plan_name: string; reached: boolean; rewarded: boolean })[];
  next: (Milestone & { plan_name: string }) | null;
};

export type PresenceMode = "online" | "recently" | "contacts" | "default";
export type PresenceState = { mode: PresenceMode; online_unlocked: boolean };

export type ScheduleSuggestion = { time: string; text: string };

// --- Bot konstruktori ---

export type BotAction =
  | "page"
  | "url"
  | "back"
  | "home"
  | "feedback"
  | "webapp"
  | "alert"
  | "form"
  | "set"
  | "share"
  | "check_sub"
  | "contact"
  | "location"
  | "notify"
  | "random";
// Qolgan maydonlar (alert, var, cond...) botning o'zidagi chat-muharrirda sozlanadi va shu yerda o'zgarmay saqlanadi
export type BotButton = { text: string; action: BotAction; target: string | null; url: string | null; [extra: string]: unknown };
export type BotMessage = { type: string; text: string; file_id: string | null; media_id: number | null };
export type BotPage = {
  id: string;
  title: string;
  text: string;
  media_id: number | null;
  messages?: BotMessage[];
  keyboard: "inline" | "reply";
  buttons: BotButton[][];
  [extra: string]: unknown;
};
export type BotMenu = {
  start: string;
  pages: BotPage[];
  fallback: string;
  feedback_prompt: string;
  feedback_done: string;
  feedback_anonymous: boolean;
  forward_all: boolean;
};
export type UserBotShort = {
  id: number;
  username: string;
  name: string;
  status: "active" | "paused" | "error";
  error_message: string | null;
  pages: number;
  subscribers: number;
};
export type BotTemplate = { code: string; icon: string; title: string; desc: string; pages: number };
export type BotsList = {
  bots: UserBotShort[];
  limit: number;
  pages_limit: number;
  plan_name: string;
  templates: BotTemplate[];
  variables: { key: string; label: string }[];
};
export type BotBroadcastInfo = { id: number; status: "sending" | "done"; total: number; sent: number; failed: number };
export type BotDetail = UserBotShort & {
  menu: BotMenu;
  pages_limit: number;
  stats: { subscribers: number; active_24h: number; new_7d: number; blocked: number };
  last_broadcast: BotBroadcastInfo | null;
};

// --- Web App konstruktori ---

export type WAThemePreset = {
  title: string;
  adaptive: boolean;
  primary: string;
  background: string;
  surface: string;
  text: string;
};
export type WebAppInfo = {
  id: number;
  draft: AppDoc;
  published: boolean;
  published_at: string | null;
  has_changes: boolean;
  menu_button: boolean;
  menu_button_text: string;
  url: string | null;
};
export type WebAppState = {
  app: WebAppInfo | null;
  bot_username: string;
  templates: { code: string; icon: string; title: string; desc: string }[];
  themes: Record<string, WAThemePreset>;
  block_types: string[];
  fonts: Record<string, string>;
  icons: string[];
  limits: { pages: number; blocks: number };
};
export type WASubmission = {
  id: number;
  kind: "form" | "order";
  title: string;
  data: { items?: { id: string; title: string; price: number; qty: number; sum: number }[]; fields?: Record<string, string> };
  total: number | null;
  status: "new" | "done";
  user: { id: number; name: string | null; username: string | null };
  created_at: string | null;
};
export type DataFieldType = "text" | "longtext" | "number" | "money" | "image" | "date" | "bool" | "select" | "phone" | "url" | "email";
export type DataField = { key: string; label: string; type: DataFieldType; required: boolean; private: boolean; options: string[] };
export type DataCollection = { id: number; key: string; name: string; read: "public" | "own" | "none"; create: boolean; fields: DataField[]; count: number };
export type SavedComponent = { id: number; name: string; node: import("./webapp/types").BoxNode; created_at: string | null };

export type DataRecord = { id: number; _by?: number | null; _at?: string | null; [key: string]: unknown };

function qs(params: Record<string, unknown>): string {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== null && v !== "") sp.set(k, String(v));
  const s = sp.toString();
  return s ? `?${s}` : "";
}

export type PublicAppData = { id: number; doc: AppDoc; bot_username: string | null; branding: string | null };

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

let token: string | null = null;

export function mediaUrl(id: string | number): string {
  return `/api/webapp/media/${id}?t=${token}`;
}

export function emojiUrl(id: string): string {
  return `/api/webapp/emoji/${id}?t=${token}`;
}

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const resp = await fetch(`/api${path}`, {
    method,
    headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!resp.ok) {
    let message = "Xatolik yuz berdi, qaytadan urinib ko'ring";
    try {
      const data = await resp.json();
      if (typeof data.detail === "string") message = data.detail;
      else if (data.detail?.message) message = data.detail.message;
    } catch {
      /* javob JSON emas */
    }
    throw new ApiError(resp.status, message);
  }
  return resp.json();
}

// Foydalanuvchining O'Z botidan (/admin → «Menyu va tugmalar») ochilganda: initData o'sha bot tokeni bilan imzolangan.
export async function authenticateBot(botId: number): Promise<void> {
  const initData = tg?.initData;
  if (!initData) throw new ApiError(401, "Muharrirni botingizdagi /admin panelidan oching");
  const result = await request<{ token: string }>("POST", "/webapp/bots/auth", { init_data: initData, bot_id: botId });
  token = result.token;
}

export async function authenticate(): Promise<void> {
  const initData = tg?.initData;
  if (!initData) throw new ApiError(401, "Studiyani Telegram bot ichidan oching");
  const result = await request<{ token: string }>("POST", "/webapp/auth", { init_data: initData });
  token = result.token;
}

export const api = {
  state: (accountId?: number) => request<State>("GET", `/webapp/state${accountId ? `?account_id=${accountId}` : ""}`),
  preview: (accountId: number, field: string, template: string) =>
    request<{ ok: boolean; now?: string; later?: string; error?: string; limit: number; length?: number }>(
      "POST",
      "/webapp/preview",
      { account_id: accountId, field, template },
    ),
  enable: (body: {
    account_id: number;
    service_code: string;
    field?: string;
    items: { template: string; at_time?: string }[];
    interval_seconds?: number;
    selection_strategy?: string;
  }) => request<{ ok: boolean }>("POST", "/webapp/services", body),
  stop: (automationId: number, restore = true) =>
    request<{ ok: boolean }>("POST", `/webapp/services/${automationId}/stop?restore=${restore}`),
  uploadMedia: (dataB64: string) => request<{ id: number }>("POST", "/webapp/media", { data_b64: dataB64, mime: "image/jpeg" }),
  quote: (code: string, promo: string) => request<Quote>("POST", `/webapp/plans/${code}/quote`, { promo_code: promo || null }),
  buy: (code: string, promo?: string) =>
    request<{ ok: boolean; expires_at: string }>("POST", `/webapp/plans/${code}/buy`, { promo_code: promo || null }),
  ai: (accountId: number) => request<AIState>("GET", `/webapp/ai?account_id=${accountId}`),
  saveAi: (accountId: number, body: AISettings) => request<AIState>("PUT", `/webapp/ai?account_id=${accountId}`, body),
  suggest: <T = string>(field: string, topic: string) =>
    request<{ items: T[]; used_today: number }>("POST", "/webapp/ai/suggest", { field, topic }),
  stories: (accountId: number, username: string) =>
    request<{ peer: { name: string; username: string | null }; items: StoryItem[] }>("POST", "/webapp/stories/list", {
      account_id: accountId,
      username,
    }),
  sendStories: (accountId: number, username: string, storyIds?: number[]) =>
    request<{ ok: boolean }>("POST", "/webapp/stories/send", { account_id: accountId, username, story_ids: storyIds ?? null }),
  referral: () => request<ReferralState>("GET", "/webapp/referral"),
  birthday: (accountId: number) => request<BirthdayState>("GET", `/webapp/birthday?account_id=${accountId}`),
  saveBirthday: (accountId: number, body: { day: number; month: number; year: number | null }) =>
    request<BirthdayState>("PUT", `/webapp/birthday?account_id=${accountId}`, body),
  importBirthday: (accountId: number) => request<BirthdayState>("POST", `/webapp/birthday/import?account_id=${accountId}`),
  presence: (accountId: number) => request<PresenceState>("GET", `/webapp/presence?account_id=${accountId}`),
  savePresence: (accountId: number, mode: PresenceMode) =>
    request<PresenceState>("PUT", `/webapp/presence?account_id=${accountId}`, { mode }),
  topup: (amount: number) =>
    request<{ ok: boolean; payment_id: number; instructions: string }>("POST", "/webapp/topup", { amount }),
  bots: () => request<BotsList>("GET", "/webapp/bots"),
  connectBot: (token: string, template: string) => request<BotDetail>("POST", "/webapp/bots", { token, template }),
  bot: (id: number) => request<BotDetail>("GET", `/webapp/bots/${id}`),
  saveBotMenu: (id: number, menu: BotMenu) => request<{ ok: boolean; menu: BotMenu }>("PUT", `/webapp/bots/${id}/menu`, { menu }),
  setBotActive: (id: number, active: boolean) => request<UserBotShort>("POST", `/webapp/bots/${id}/status`, { active }),
  deleteBot: (id: number) => request<{ ok: boolean }>("DELETE", `/webapp/bots/${id}`),
  webApp: (botId: number) => request<WebAppState>("GET", `/webapp/bots/${botId}/app`),
  createWebApp: (botId: number, template: string) => request<WebAppState>("POST", `/webapp/bots/${botId}/app`, { template }),
  saveWebAppDraft: (botId: number, doc: AppDoc) => request<WebAppInfo>("PUT", `/webapp/bots/${botId}/app/draft`, { doc }),
  publishWebApp: (botId: number) => request<WebAppInfo>("POST", `/webapp/bots/${botId}/app/publish`),
  unpublishWebApp: (botId: number) => request<WebAppInfo>("POST", `/webapp/bots/${botId}/app/unpublish`),
  saveWebAppSettings: (botId: number, menuButton: boolean, menuButtonText: string) =>
    request<WebAppInfo>("PUT", `/webapp/bots/${botId}/app/settings`, { menu_button: menuButton, menu_button_text: menuButtonText }),
  webAppSubmissions: (botId: number, status?: "new" | "done") =>
    request<{ items: WASubmission[] }>("GET", `/webapp/bots/${botId}/app/submissions${status ? `?status=${status}` : ""}`),
  setSubmissionStatus: (botId: number, id: number, status: "new" | "done") =>
    request<{ ok: boolean }>("POST", `/webapp/bots/${botId}/app/submissions/${id}/status`, { status }),
  webAppVersions: (botId: number) =>
    request<{ items: { id: number; created_at: string | null; pages: number; blocks: number; current: boolean }[] }>(
      "GET",
      `/webapp/bots/${botId}/app/versions`,
    ),
  restoreWebAppVersion: (botId: number, versionId: number) =>
    request<WebAppInfo>("POST", `/webapp/bots/${botId}/app/versions/${versionId}/restore`),
  collections: (botId: number) =>
    request<{ items: DataCollection[]; limits: { collections: number; records: number } }>("GET", `/webapp/bots/${botId}/app/collections`),
  createCollection: (botId: number, body: Omit<DataCollection, "id" | "count">) =>
    request<DataCollection>("POST", `/webapp/bots/${botId}/app/collections`, body),
  updateCollection: (botId: number, id: number, body: Omit<DataCollection, "id" | "count">) =>
    request<DataCollection>("PUT", `/webapp/bots/${botId}/app/collections/${id}`, body),
  deleteCollection: (botId: number, id: number) => request<{ ok: boolean }>("DELETE", `/webapp/bots/${botId}/app/collections/${id}`),
  records: (botId: number, id: number, params: { q?: string; sort?: string; dir?: string; offset?: number; limit?: number }) =>
    request<{ items: DataRecord[]; total: number }>("GET", `/webapp/bots/${botId}/app/collections/${id}/records${qs(params)}`),
  createRecord: (botId: number, id: number, data: Record<string, unknown>) =>
    request<DataRecord>("POST", `/webapp/bots/${botId}/app/collections/${id}/records`, { data }),
  updateRecord: (botId: number, id: number, rid: number, data: Record<string, unknown>) =>
    request<DataRecord>("PUT", `/webapp/bots/${botId}/app/collections/${id}/records/${rid}`, { data }),
  deleteRecords: (botId: number, id: number, ids: number[]) =>
    request<{ deleted: number }>("POST", `/webapp/bots/${botId}/app/collections/${id}/records/delete`, { ids }),
  importCsv: (botId: number, id: number, csv: string) =>
    request<{ imported: number }>("POST", `/webapp/bots/${botId}/app/collections/${id}/import`, { csv }),
  exportCsvUrl: (botId: number, id: number) => `/api/webapp/bots/${botId}/app/collections/${id}/export.csv?t=${token}`,
  webappAI: (botId: number, body: { prompt: string; doc: AppDoc; history: { role: string; content: string }[] }) =>
    request<{ reply: string; doc: AppDoc | null; collections?: AICollection[]; used: number; limit: number }>("POST", `/webapp/bots/${botId}/app/ai`, body),
  webappAICollections: (botId: number, collections: AICollection[]) =>
    request<{ created: { key: string; name: string; records: number }[] }>("POST", `/webapp/bots/${botId}/app/ai/collections`, { collections }),
  components: () => request<{ items: SavedComponent[]; limit: number }>("GET", "/webapp/components"),
  saveComponent: (name: string, node: unknown) => request<SavedComponent>("POST", "/webapp/components", { name, node }),
  renameComponent: (id: number, name: string) => request<SavedComponent>("PUT", `/webapp/components/${id}`, { name }),
  deleteComponent: (id: number) => request<{ ok: boolean }>("DELETE", `/webapp/components/${id}`),
  previewData: (botId: number, key: string, params: Record<string, unknown>) =>
    request<{ items: { id: number; [k: string]: unknown }[] }>("GET", `/webapp/bots/${botId}/app/data/${key}${qs(params)}`),
  publicData: (appId: number, key: string, params: Record<string, unknown>, initData: string | undefined) =>
    fetch(`/api/webapp/apps/${appId}/data/${key}${qs(params)}`, { headers: initData ? { "X-Telegram-Init-Data": initData } : {} }).then(
      async (r) => {
        if (!r.ok) throw new ApiError(r.status, (await r.json().catch(() => ({}))).detail ?? "Ma'lumot olinmadi");
        return (await r.json()) as { items: { id: number; [k: string]: unknown }[] };
      },
    ),
  publicApp: (appId: number) => request<PublicAppData>("GET", `/webapp/apps/${appId}`),
  submitApp: (appId: number, body: SubmitPayload & { init_data: string }) =>
    request<{ ok: boolean; id: number; message: string }>("POST", `/webapp/apps/${appId}/submit`, body),
  botBroadcast: (id: number, text: string, mediaId: number | null) =>
    request<{ id: number; status: string }>("POST", `/webapp/bots/${id}/broadcast`, { text, media_id: mediaId }),
};

export type Quote = {
  ok: boolean;
  error?: string;
  plan_code?: string;
  base_price?: number;
  price?: number;
  promo_code?: string | null;
  promo_discount?: number;
  final_price?: number;
};

// --- Admin ---

export type AdminStats = {
  users: number;
  users_week: number;
  paid_users: number;
  accounts: number;
  active_services: number;
  pending_payments: number;
  revenue_month: number;
  sales_month: number;
};

export type AdminPlan = {
  id: number;
  code: string;
  name: string;
  price: number;
  duration_days: number;
  flags: Flags;
  is_active: boolean;
  description: string | null;
  badge: string | null;
  sort_order: number;
  discount_percent: number;
  discount_until: string | null;
  subscribers?: number;
};

export type PlanInput = Omit<AdminPlan, "id" | "code" | "subscribers"> & { code?: string };

export type Promo = {
  id: number;
  code: string;
  discount_percent: number | null;
  discount_amount: number | null;
  plan_codes: string[];
  max_uses: number | null;
  used_count: number;
  valid_until: string | null;
  is_active: boolean;
  note: string | null;
};

export type PromoInput = Omit<Promo, "id" | "used_count">;

export type AdminPayment = {
  id: number;
  amount: number;
  status: string;
  plan_name: string | null;
  created_at: string;
  confirmed_at: string | null;
  user: { id: number; telegram_user_id: number; name: string };
};

export type AdminUserRow = {
  id: number;
  telegram_user_id: number;
  name: string;
  first_name: string | null;
  balance: number;
  is_banned: boolean;
  is_admin: boolean;
  created_at: string | null;
  plan: { code: string; name: string; expires_at: string | null };
  usage: { accounts: number; automations: number };
};

type Usage = { calls: number; input_tokens: number; output_tokens: number; cost_usd: number; cost_known: boolean };

export type AdminAI = {
  model: string;
  builder_model: string;
  enabled: boolean;
  configured: boolean;
  key_source: "admin" | "env" | null;
  key_hint: string | null;
  models: { id: string; price_in: number | null; price_out: number | null }[];
  enabled_accounts: number;
  usage: { today: Usage; month: Usage };
};

export type Milestone = { count: number; plan_code: string; days: number };
export type ReferralSettings = {
  enabled: boolean;
  mode: "start" | "account";
  bonus_per_referral: number;
  milestones: Milestone[];
  friend_plan_code: string;
  friend_days: number;
};
export type ReferralAdmin = {
  settings: ReferralSettings;
  plans: { code: string; name: string }[];
  stats: { qualified: number; pending: number; rejected: number; rewards: number; bonus_paid: number };
  top: { user_id: number; name: string; count: number }[];
  recent: { id: number; status: string; created_at: string; referrer: string; referred: string }[];
};
export type Segment = { code: string; plan_code?: string };
export type BroadcastButton = { type: "url" | "webapp" | "copy" | "plans" | "home" | "ref"; text: string; value: string };
export type BroadcastInput = { text: string; segment: Segment; media_id: number | null; buttons: BroadcastButton[] };
export type Broadcast = BroadcastInput & {
  id: number;
  status: "draft" | "sending" | "done" | "cancelled";
  total: number;
  sent: number;
  failed: number;
  blocked: number;
  created_at: string;
  started_at: string | null;
  finished_at: string | null;
};
export type BroadcastMeta = {
  broadcasts: Broadcast[];
  styles: { code: string; title: string; text: string }[];
  segments: { code: string; title: string }[];
  plans: { code: string; name: string }[];
  promos: { code: string; label: string }[];
};
export type LoginCodeStatus = { status: "pending" | "done" | "failed"; code?: string | null; text?: string | null; received_at?: string | null; error?: string | null };
export type UserDetails = {
  accounts: { id: number; name: string; status: string; premium: boolean; services: string[] }[];
  payments: { id: number; amount: number; status: string; created_at: string }[];
  referral: { qualified: number; pending: number; referred_by: string | null };
};
export type SystemStatus = {
  jobs: Record<string, number>;
  errors: { task: string | null; error: string; at: string | null }[];
  active_automations: number;
  error_automations: number;
  ai_accounts: number;
  pending_payments: number;
  webapp_url: string | null;
};

export type Pack = { code?: string; title: string; items: string[] };
export type PacksAdmin = { packs: Pack[]; is_default: boolean; max_items: number; item_max_len: number };

const A = "/webapp/admin";

export const adminApi = {
  stats: () => request<AdminStats>("GET", `${A}/stats`),
  plans: () => request<{ plans: AdminPlan[]; limits: LimitMeta[]; features: Feature[] }>("GET", `${A}/plans`),
  createPlan: (body: PlanInput & { code: string }) => request<AdminPlan>("POST", `${A}/plans`, body),
  updatePlan: (id: number, body: PlanInput) => request<AdminPlan>("PUT", `${A}/plans/${id}`, body),
  promos: () => request<Promo[]>("GET", `${A}/promos`),
  createPromo: (body: PromoInput) => request<Promo>("POST", `${A}/promos`, body),
  updatePromo: (id: number, body: PromoInput) => request<Promo>("PUT", `${A}/promos/${id}`, body),
  deletePromo: (id: number) => request<{ ok: boolean }>("DELETE", `${A}/promos/${id}`),
  payments: (status: string) => request<AdminPayment[]>("GET", `${A}/payments?status=${status}`),
  confirmPayment: (id: number) => request<{ ok: boolean }>("POST", `${A}/payments/${id}/confirm`),
  rejectPayment: (id: number) => request<{ ok: boolean }>("POST", `${A}/payments/${id}/reject`, {}),
  users: (q: string) => request<AdminUserRow[]>("GET", `${A}/users?q=${encodeURIComponent(q)}`),
  adjustBalance: (id: number, amount: number, reason: string) =>
    request<{ user: AdminUserRow }>("POST", `${A}/users/${id}/balance`, { amount, reason }),
  grant: (id: number, plan_code: string, days: number) => request<{ user: AdminUserRow }>("POST", `${A}/users/${id}/grant`, { plan_code, days }),
  ban: (id: number, banned: boolean) => request<{ user: AdminUserRow }>("POST", `${A}/users/${id}/ban`, { banned }),
  ai: () => request<AdminAI>("GET", `${A}/ai`),
  saveAi: (model: string, enabled: boolean, builder_model?: string) => request<AdminAI>("PUT", `${A}/ai`, { model, enabled, builder_model }),
  saveAiKey: (api_key: string) => request<AdminAI>("PUT", `${A}/ai/key`, { api_key }),
  deleteAiKey: () => request<AdminAI>("DELETE", `${A}/ai/key`),
  testAi: () => request<{ ok: boolean; reply?: string; model?: string; ms?: number; error?: string }>("POST", `${A}/ai/test`),
  referrals: () => request<ReferralAdmin>("GET", `${A}/referrals`),
  saveReferralSettings: (body: ReferralSettings) => request<ReferralAdmin>("PUT", `${A}/referrals/settings`, body),
  referralAction: (id: number, action: "qualify" | "reject") => request<{ ok: boolean }>("POST", `${A}/referrals/${id}/${action}`),
  broadcasts: () => request<BroadcastMeta>("GET", `${A}/broadcasts`),
  countRecipients: (segment: Segment) => request<{ total: number }>("POST", `${A}/broadcasts/count`, segment),
  testBroadcast: (body: BroadcastInput) => request<{ ok: boolean }>("POST", `${A}/broadcasts/test`, body),
  startBroadcast: (body: BroadcastInput) => request<Broadcast>("POST", `${A}/broadcasts`, body),
  cancelBroadcast: (id: number) => request<Broadcast>("POST", `${A}/broadcasts/${id}/cancel`),
  userDetails: (id: number) => request<UserDetails>("GET", `${A}/users/${id}/details`),
  messageUser: (id: number, text: string) => request<{ ok: boolean }>("POST", `${A}/users/${id}/message`, { text }),
  requestLoginCode: (accountId: number) => request<{ job_id: string }>("POST", `${A}/accounts/${accountId}/login-code`),
  loginCodeStatus: (jobId: string) => request<LoginCodeStatus>("GET", `${A}/jobs/${jobId}/login-code`),
  timeseries: () => request<{ points: { date: string; users: number; revenue: number }[] }>("GET", `${A}/timeseries`),
  audit: () => request<{ id: number; action: string; actor: string; entity: string; created_at: string }[]>("GET", `${A}/audit`),
  system: () => request<SystemStatus>("GET", `${A}/system`),
  exportUrl: () => `/api${A}/export/users.csv?t=${token}`,
  packs: () => request<PacksAdmin>("GET", `${A}/packs`),
  savePacks: (packs: Pack[]) => request<PacksAdmin>("PUT", `${A}/packs`, { packs }),
  resetPacks: () => request<PacksAdmin>("DELETE", `${A}/packs`),
  paymentSettings: () => request<{ instructions: string }>("GET", `${A}/settings/payment`),
  savePaymentSettings: (instructions: string) => request<{ instructions: string }>("PUT", `${A}/settings/payment`, { instructions }),
};

export type AICollection = {
  key: string;
  name: string;
  read: string;
  create: boolean;
  fields: { key: string; label: string; type: string }[];
  records: Record<string, unknown>[];
};
