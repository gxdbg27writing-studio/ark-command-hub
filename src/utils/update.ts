export type UpdateStatus = "idle" | "checking" | "hasUpdate" | "upToDate" | "noRelease" | "networkError";

export interface ReleaseInfo {
  version: string;
  name: string;
  notes: string;
  htmlUrl: string;
  publishedAt: string;
  assets: { name: string; url: string; size: number }[];
}

export interface UpdateResult {
  status: UpdateStatus;
  current: string;
  latest?: ReleaseInfo;
  checkedAt: number;
  message?: string;
}

export const REPO_URL = "https://github.com/gxdbg27writing-studio/ark-command-hub";
export const RELEASES_PAGE = `${REPO_URL}/releases/latest`;
export const RELEASE_API = "https://api.github.com/repos/gxdbg27writing-studio/ark-command-hub/releases/latest";
export const CACHE_KEY = "ark-command-hub:update-cache:v1";
export const CACHE_TTL = 6 * 60 * 60 * 1000;

export function currentVersion(): string {
  return typeof __APP_VERSION__ === "string" ? __APP_VERSION__ : "0.0.0";
}

/** 解析 semver（允许前缀 v，忽略预发布/构建后缀），非法版本视为 0.0.0 */
export function parseVersion(v: string): [number, number, number] {
  const m = /^v?(\d+)\.(\d+)\.(\d+)/i.exec(String(v ?? "").trim());
  if (!m) return [0, 0, 0];
  return [Number(m[1]), Number(m[2]), Number(m[3])];
}

/** a > b 返回 1，相等返回 0，a < b 返回 -1 */
export function compareVersion(a: string, b: string): number {
  const pa = parseVersion(a);
  const pb = parseVersion(b);
  for (let i = 0; i < 3; i++) {
    if (pa[i] !== pb[i]) return pa[i] > pb[i] ? 1 : -1;
  }
  return 0;
}

function asString(v: unknown): string {
  return typeof v === "string" ? v : "";
}

/** 将 GitHub Release JSON 规整为内部结构；非对象返回 null */
export function normalizeRelease(raw: unknown): ReleaseInfo | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const tag = asString(r.tag_name) || asString(r.name);
  if (!tag) return null;
  const assetsRaw = Array.isArray(r.assets) ? r.assets : [];
  const assets = assetsRaw
    .filter((a): a is Record<string, unknown> => !!a && typeof a === "object")
    .map((a) => ({
      name: asString(a.name),
      url: asString(a.browser_download_url) || asString(a.url),
      size: typeof a.size === "number" ? a.size : 0,
    }))
    .filter((a) => a.name && a.url);
  return {
    version: tag.replace(/^v/i, ""),
    name: asString(r.name) || tag,
    notes: asString(r.body),
    htmlUrl: asString(r.html_url) || RELEASES_PAGE,
    publishedAt: asString(r.published_at),
    assets,
  };
}

export interface CheckOptions {
  current?: string;
  fetchImpl?: typeof fetch;
  now?: () => number;
  timeoutMs?: number;
  /** 忽略本地缓存强制联网 */
  force?: boolean;
}

function readCache(now: number): UpdateResult | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const cached = JSON.parse(raw) as UpdateResult;
    if (!cached || typeof cached.checkedAt !== "number") return null;
    if (now - cached.checkedAt > CACHE_TTL) return null;
    if (cached.checkedAt > now + 60_000) return null;
    return { ...cached, status: cached.status === "checking" ? "idle" : cached.status };
  } catch {
    return null;
  }
}

function writeCache(result: UpdateResult): void {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(result));
  } catch {
    /* 隐私模式或存储满时静默降级 */
  }
}

export function clearUpdateCache(): void {
  try {
    localStorage.removeItem(CACHE_KEY);
  } catch {
    /* ignore */
  }
}

/** 从 GitHub Releases 获取最新发布版并和当前版本比较；有 6 小时本地缓存，断网时安全降级 */
export async function checkForUpdate(opts: CheckOptions = {}): Promise<UpdateResult> {
  const current = opts.current ?? currentVersion();
  const now = opts.now ?? (() => Date.now());
  const ts = now();
  if (!opts.force) {
    const cached = readCache(ts);
    if (cached) return { ...cached, current };
  }

  const fetchImpl = opts.fetchImpl ?? (typeof fetch === "function" ? fetch.bind(globalThis) : undefined);
  if (!fetchImpl) {
    return { status: "networkError", current, checkedAt: ts, message: "当前环境不支持联网检查" };
  }

  const timeoutMs = opts.timeoutMs ?? 6000;
  const controller = typeof AbortController === "function" ? new AbortController() : undefined;
  const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : undefined;

  try {
    const res = await fetchImpl(RELEASE_API, {
      headers: { Accept: "application/vnd.github+json" },
      signal: controller?.signal,
    });
    if (res.status === 404) {
      const result: UpdateResult = { status: "noRelease", current, checkedAt: ts, message: "仓库尚未发布正式版本" };
      writeCache(result);
      return result;
    }
    if (!res.ok) {
      return { status: "networkError", current, checkedAt: ts, message: `GitHub 返回 HTTP ${res.status}` };
    }
    const latest = normalizeRelease(await res.json());
    if (!latest) {
      return { status: "networkError", current, checkedAt: ts, message: "发布信息格式异常" };
    }
    const hasUpdate = compareVersion(latest.version, current) > 0;
    const result: UpdateResult = { status: hasUpdate ? "hasUpdate" : "upToDate", current, latest, checkedAt: ts };
    writeCache(result);
    return result;
  } catch (err) {
    const aborted = err instanceof Error && err.name === "AbortError";
    return {
      status: "networkError",
      current,
      checkedAt: ts,
      message: aborted ? "联网检查超时，已按离线模式继续" : "无法连接 GitHub，可能正在离线或网络受限",
    };
  } finally {
    if (timer) clearTimeout(timer);
  }
}

/** 纯文本章节提取：把 markdown 粗体/标题符号清理成适合界面显示的文本，不渲染 HTML */
export function plainNotes(md: string, max = 1400): string {
  const text = String(md ?? "")
    .replace(/\r\n/g, "\n")
    .replace(/^#{1,6}\s*/gm, "")
    .replace(/\*\*(.*?)\*\*/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/^\s*[-*]\s+/gm, "· ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  return text.length > max ? `${text.slice(0, max)}…` : text;
}
