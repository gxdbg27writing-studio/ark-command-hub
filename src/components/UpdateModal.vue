<script setup lang="ts">
import { computed, ref } from "vue";
import AppIcon from "./AppIcon.vue";
import { checkForUpdate, currentVersion, plainNotes, RELEASES_PAGE, REPO_URL, type UpdateResult } from "@/utils/update";

const open = ref(false);
const busy = ref(false);
const result = ref<UpdateResult | null>(null);
const copied = ref(false);

const ver = currentVersion();
const latest = computed(() => result.value?.latest);

async function run(force = false): Promise<void> {
  if (busy.value) return;
  busy.value = true;
  result.value = await checkForUpdate({ force });
  busy.value = false;
}

async function openModal(): Promise<void> {
  open.value = true;
  copied.value = false;
  await run(true);
}

function close(): void {
  open.value = false;
}

const statusText = computed(() => {
  const r = result.value;
  if (busy.value && !r) return "正在连接 GitHub Releases 检查更新…";
  if (!r) return "";
  switch (r.status) {
    case "hasUpdate":
      return `发现新版本 v${r.latest?.version}`;
    case "upToDate":
      return `已是最新版本 v${r.current}`;
    case "noRelease":
      return "仓库尚未发布正式 Release，当前使用离线内嵌数据";
    case "networkError":
      return r.message || "联网检查失败，已保持离线可用";
    default:
      return "检查中…";
  }
});

function fmtSize(n: number): string {
  if (!n) return "";
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / 1024 / 1024).toFixed(2)} MB`;
}

function fmtDate(s: string): string {
  if (!s) return "";
  const d = new Date(s);
  return Number.isNaN(d.getTime()) ? s : d.toLocaleDateString("zh-CN");
}

async function copyLink(url: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(url);
    copied.value = true;
    setTimeout(() => (copied.value = false), 1500);
  } catch {
    copied.value = false;
  }
}
</script>

<template>
  <button type="button" class="version-btn" :data-v="ver" :title="`当前版本 v${ver}，点击检查更新`" @click="openModal">
    <span class="vb-dot" /><span class="vb-label">v{{ ver }} · 检查更新</span>
  </button>

  <Teleport to="body">
    <Transition name="fade">
      <div v-if="open" class="um-mask" @click.self="close">
        <div class="um-card hud" role="dialog" aria-modal="true" aria-labelledby="um-title">
          <header class="um-head">
            <span class="um-ico"><AppIcon name="globe" :size="17" /></span>
            <h3 id="um-title">更新系统</h3>
            <button type="button" class="um-x" aria-label="关闭更新面板" @click="close"><AppIcon name="close" :size="14" /></button>
          </header>

          <div class="um-row">
            <div class="um-ver">
              <span>当前版本</span>
              <b>v{{ ver }}</b>
            </div>
            <div class="um-ver">
              <span>最新发布</span>
              <b>{{ latest ? `v${latest.version}` : busy ? "检查中…" : "—" }}</b>
            </div>
          </div>

          <p class="um-status" :class="result?.status" data-testid="update-status">{{ statusText }}</p>

          <div v-if="result?.status === 'hasUpdate' && latest" class="um-release">
            <div class="um-rel-head">
              <b>{{ latest.name }}</b>
              <small v-if="latest.publishedAt">发布于 {{ fmtDate(latest.publishedAt) }}</small>
            </div>
            <pre v-if="plainNotes(latest.notes)" class="um-notes">{{ plainNotes(latest.notes) }}</pre>
            <div v-if="latest.assets.length" class="um-assets">
              <a v-for="a in latest.assets" :key="a.name" class="um-asset" :href="a.url" target="_blank" rel="noopener noreferrer">
                <AppIcon name="arrowRight" :size="13" />
                <span>{{ a.name }}</span>
                <small>{{ fmtSize(a.size) }}</small>
              </a>
            </div>
            <div class="um-actions">
              <a class="btn btn-primary btn-sm" :href="RELEASES_PAGE" target="_blank" rel="noopener noreferrer">
                <AppIcon name="globe" :size="14" /> 打开发布页下载
              </a>
              <button type="button" class="btn btn-ghost btn-sm" @click="copyLink(latest.htmlUrl)">
                <AppIcon :name="copied ? 'check' : 'copy'" :size="14" /> {{ copied ? "链接已复制" : "复制下载链接" }}
              </button>
            </div>
            <p class="um-hint">离线单文件版可直接下载本次 Release 附件替代本地 HTML；网页版刷新 GitHub Pages 即为最新。</p>
          </div>

          <div v-else-if="result?.status === 'upToDate'" class="um-ok">
            <AppIcon name="shield" :size="16" /> 当前已是最新发布版，无需更新。
          </div>

          <div v-else-if="result?.status === 'networkError' || result?.status === 'noRelease'" class="um-fallback">
            <p>检查更新不会影响本地使用：离线数据仍完整内嵌。你可以手动前往仓库查看发布记录。</p>
            <div class="um-actions">
              <a class="btn btn-sm" :href="REPO_URL + '/releases'" target="_blank" rel="noopener noreferrer">
                <AppIcon name="globe" :size="14" /> GitHub 发布记录
              </a>
              <button type="button" class="btn btn-amber btn-sm" :disabled="busy" @click="run(true)">
                <AppIcon name="spark" :size="14" /> {{ busy ? "重试中…" : "重新检查" }}
              </button>
            </div>
          </div>

          <footer class="um-foot">
            <span class="um-src">来源：GitHub Releases API · 6 小时内缓存</span>
            <span class="um-spacer" />
            <button type="button" class="btn btn-ghost btn-sm" :disabled="busy" @click="run(true)">
              <AppIcon name="spark" :size="14" /> {{ busy ? "检查中…" : "重新检查" }}
            </button>
          </footer>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.version-btn {
  display: flex; align-items: center; gap: 7px; width: 100%;
  padding: 7px 10px; border-radius: 9px; border: 1px solid var(--line);
  background: rgba(8, 22, 31, 0.72); color: var(--muted);
  font: inherit; font-size: 11.5px; cursor: pointer; text-align: left;
  transition: color .16s, border-color .16s, background .16s;
}
.version-btn:hover { color: var(--cyan); border-color: var(--line-strong); background: rgba(63, 224, 255, 0.08); }
.vb-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--cyan); box-shadow: 0 0 8px var(--cyan); flex: none; }

.um-mask { position: fixed; inset: 0; z-index: 130; display: flex; align-items: center; justify-content: center; padding: 18px; background: rgba(2, 7, 11, 0.72); backdrop-filter: blur(6px); }
.um-card { width: min(560px, 100%); max-height: min(82vh, 680px); overflow: auto; padding: 18px 20px 16px; display: flex; flex-direction: column; gap: 12px; }
.um-head { display: flex; align-items: center; gap: 10px; }
.um-head h3 { margin: 0; font-size: 17px; flex: 1; }
.um-ico { width: 32px; height: 32px; border-radius: 9px; display: inline-flex; align-items: center; justify-content: center; color: var(--cyan); background: rgba(63, 224, 255, 0.1); border: 1px solid rgba(63, 224, 255, 0.3); }
.um-x { width: 30px; height: 30px; border-radius: 8px; border: 1px solid var(--line); background: transparent; color: var(--muted); cursor: pointer; display: inline-flex; align-items: center; justify-content: center; }
.um-x:hover { color: var(--text); border-color: var(--line-strong); }
.um-row { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.um-ver { display: flex; flex-direction: column; gap: 2px; padding: 10px 12px; border: 1px solid var(--line); border-radius: 10px; background: rgba(6, 18, 26, 0.7); }
.um-ver span { font-size: 11.5px; color: var(--dim); font-family: var(--mono); letter-spacing: 1px; }
.um-ver b { font-family: var(--mono); font-size: 18px; color: var(--text); }
.um-status { margin: 0; font-size: 14px; color: var(--muted); line-height: 1.6; }
.um-status.hasUpdate { color: var(--green); font-weight: 600; }
.um-status.upToDate { color: var(--cyan); }
.um-status.networkError { color: var(--amber); }
.um-release { display: flex; flex-direction: column; gap: 10px; padding: 12px; border-radius: 11px; border: 1px solid var(--line); background: rgba(6, 18, 26, 0.6); }
.um-rel-head { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; flex-wrap: wrap; }
.um-rel-head b { font-size: 14.5px; }
.um-rel-head small { color: var(--dim); font-size: 12px; }
.um-notes { margin: 0; padding: 10px 12px; border-radius: 8px; background: rgba(0, 0, 0, 0.28); border: 1px solid var(--line); color: var(--muted); font-family: var(--font); font-size: 12.5px; line-height: 1.65; white-space: pre-wrap; word-break: break-word; max-height: 180px; overflow: auto; }
.um-assets { display: flex; flex-direction: column; gap: 6px; }
.um-asset { display: flex; align-items: center; gap: 8px; padding: 8px 10px; border-radius: 8px; border: 1px solid var(--line); color: var(--cyan); font-size: 13px; }
.um-asset span { flex: 1; min-width: 0; word-break: break-all; }
.um-asset small { color: var(--dim); font-family: var(--mono); font-size: 11.5px; }
.um-asset:hover { border-color: var(--line-strong); background: rgba(63, 224, 255, 0.07); }
.um-actions { display: flex; flex-wrap: wrap; gap: 8px; }
.um-hint { margin: 0; font-size: 12px; color: var(--dim); line-height: 1.6; }
.um-ok { display: flex; align-items: center; gap: 8px; padding: 11px 12px; border-radius: 10px; border: 1px solid rgba(93, 242, 166, 0.3); background: rgba(93, 242, 166, 0.07); color: var(--green); font-size: 13.5px; }
.um-fallback { display: flex; flex-direction: column; gap: 10px; padding: 11px 12px; border-radius: 10px; border: 1px dashed var(--line); background: rgba(6, 18, 26, 0.5); }
.um-fallback p { margin: 0; color: var(--muted); font-size: 13px; line-height: 1.6; }
.um-foot { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; padding-top: 10px; border-top: 1px solid var(--line); }
.um-src { font-size: 11.5px; color: var(--dim); flex: 1; min-width: 140px; }
.um-spacer { flex: 1; }

@media (max-width: 1080px) {
  .version-btn { justify-content: center; padding: 7px 0; font-size: 0; gap: 0; }
  .version-btn .vb-dot { display: none; }
  .version-btn::after { content: "v" attr(data-v); font-size: 10.5px; font-family: var(--mono); color: var(--cyan); }
}
@media (max-width: 860px) {
  .version-btn { display: none; }
}
</style>
