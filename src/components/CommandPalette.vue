<script setup lang="ts">
import { computed, nextTick, ref, watch } from "vue";
import AppIcon from "./AppIcon.vue";
import { searchAll } from "@/utils/search";
import { cmdDraft, comboDraft, creatureDraft, itemDraft, shortText } from "@/utils/entries";
import { useCopy, type EntryDraft } from "@/utils/copy";
import { sfx } from "@/utils/sound";

const props = defineProps<{ open: boolean }>();
const emit = defineEmits<{ (e: "update:open", v: boolean): void }>();

const q = ref("");
const selected = ref(0);
const inputEl = ref<HTMLInputElement | null>(null);
const { copy } = useCopy();

interface Hit {
  key: string;
  typeLabel: string;
  tint: string;
  title: string;
  sub: string;
  cmd: string;
  entry: EntryDraft;
}

const hits = computed<Hit[]>(() => {
  const r = searchAll(q.value);
  const out: Hit[] = [];
  for (const c of r.commands) {
    const e = cmdDraft(c);
    out.push({ key: e.key, typeLabel: "指令", tint: "#35e0ff", title: c.name, sub: c.code, cmd: e.cmd, entry: e });
  }
  for (const it of r.items) {
    const e = itemDraft(it);
    out.push({ key: e.key, typeLabel: "物品", tint: "#ff8a5c", title: e.title, sub: `${it.name} · ${it.code}`, cmd: it.cmd, entry: e });
  }
  for (const d of r.creatures) {
    const e = creatureDraft(d, "tame");
    out.push({ key: e.key, typeLabel: "生物", tint: "#ff6b9d", title: d.cn, sub: `${d.en} · ${d.cls}`, cmd: e.cmd, entry: e });
  }
  for (const cb of r.combos) {
    const e = comboDraft(cb);
    out.push({ key: e.key, typeLabel: "连招", tint: "#ffb648", title: cb.title, sub: `${cb.cmds.length} 条指令`, cmd: cb.fullCmd, entry: e });
  }
  return out;
});

const EXAMPLES = ["泰克步枪", "麻醉箭", "GMSummon", "霸王龙", "无敌", "满级"];

watch(q, () => (selected.value = 0));

watch(
  () => props.open,
  async (isOpen) => {
    if (!isOpen) return;
    q.value = "";
    selected.value = 0;
    sfx.open();
    await nextTick();
    inputEl.value?.focus();
  },
);

function close(): void {
  emit("update:open", false);
  sfx.click();
}

function move(delta: number): void {
  const n = hits.value.length;
  if (!n) return;
  selected.value = (selected.value + delta + n) % n;
  sfx.hover();
  nextTick(() => {
    document.querySelector(".pal-row.sel")?.scrollIntoView({ block: "nearest" });
  });
}

function pick(h: Hit): void {
  void copy(h.cmd, h.entry, h.title);
}

function onKey(e: KeyboardEvent): void {
  if (e.key === "ArrowDown") {
    e.preventDefault();
    move(1);
  } else if (e.key === "ArrowUp") {
    e.preventDefault();
    move(-1);
  } else if (e.key === "Enter") {
    e.preventDefault();
    const h = hits.value[selected.value];
    if (h) pick(h);
  } else if (e.key === "Escape") {
    e.preventDefault();
    close();
  }
}

function useExample(word: string): void {
  q.value = word;
  nextTick(() => inputEl.value?.focus());
}
</script>

<template>
  <Teleport to="body">
    <Transition name="pal">
      <div v-if="open" class="pal-overlay" @mousedown.self="close">
        <div class="pal hud" role="dialog" aria-modal="true" aria-label="全局搜索：指令 / 物品 / 生物 / 连招">
          <div class="pal-input-row">
            <span class="pal-lead"><AppIcon name="search" :size="18" /></span>
            <input
              ref="inputEl"
              v-model="q"
              class="pal-input"
              type="text"
              autocomplete="off"
              spellcheck="false"
              placeholder="搜索 指令 / 物品 / 生物 / 连招：中文名、英文名、代码都可以"
              aria-label="全局搜索"
              @keydown="onKey"
            />
            <kbd class="kbd">ESC</kbd>
          </div>

          <div class="pal-body" role="listbox" aria-label="搜索结果">
            <div v-if="!q.trim()" class="pal-start">
              <div class="pal-start-title"><AppIcon name="spark" :size="15" /> 试试搜这些</div>
              <div class="chips pal-examples">
                <button v-for="w in EXAMPLES" :key="w" type="button" class="chip" @click="useExample(w)">{{ w }}</button>
              </div>
              <p class="pal-tip">支持多关键词组合搜索，例如输入「泰克 剑」或「150 霸王龙」。</p>
            </div>
            <div v-else-if="!hits.length" class="pal-empty">
              <AppIcon name="search" :size="26" />
              <span>没有找到和「{{ q.trim() }}」相关的条目</span>
              <small>换个中文名 / 英文名 / 代码试试，比如「麻醉箭」「Rex」「god」</small>
            </div>
            <template v-else>
              <button
                v-for="(h, i) in hits"
                :key="h.key"
                type="button"
                class="pal-row"
                :class="{ sel: i === selected }"
                role="option"
                :aria-selected="i === selected"
                @mousemove="selected = i"
                @click="pick(h)"
              >
                <span class="badge" :style="{ '--tint': h.tint }">{{ h.typeLabel }}</span>
                <span class="pal-main">
                  <b>{{ h.title }}</b>
                  <small>{{ h.sub }}</small>
                </span>
                <code class="pal-cmd">{{ shortText(h.cmd, 38) }}</code>
                <span class="pal-go"><AppIcon :name="i === selected ? 'check' : 'copy'" :size="14" /></span>
              </button>
            </template>
          </div>

          <div class="pal-foot">
            <span><kbd class="kbd">↑</kbd><kbd class="kbd">↓</kbd> 选择</span>
            <span><kbd class="kbd">Enter</kbd> 复制指令</span>
            <span><kbd class="kbd">Esc</kbd> 关闭</span>
            <span class="pal-count">{{ q.trim() ? `${hits.length} 条结果` : "全部数据本地存储 · 不联网" }}</span>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.pal-overlay {
  position: fixed;
  inset: 0;
  z-index: 200;
  display: flex;
  justify-content: center;
  align-items: flex-start;
  padding: 11vh 16px 16px;
  background: rgba(2, 7, 11, 0.72);
  backdrop-filter: blur(6px);
}
.pal {
  width: min(760px, 100%);
  max-height: 74vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  box-shadow: 0 30px 80px -20px rgba(0, 0, 0, 0.9), 0 0 60px -24px rgba(63, 224, 255, 0.7);
}
.pal-input-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 18px;
  border-bottom: 1px solid var(--line);
  background: rgba(63, 224, 255, 0.04);
}
.pal-lead { color: var(--cyan); display: flex; }
.pal-input {
  flex: 1;
  min-width: 0;
  border: none;
  outline: none;
  background: transparent;
  color: var(--text);
  font: inherit;
  font-size: 16px;
}
.pal-input::placeholder { color: var(--dim); }
.pal-body { overflow-y: auto; padding: 8px; min-height: 120px; }
.pal-start { padding: 14px 12px 10px; }
.pal-start-title { display: flex; align-items: center; gap: 8px; color: var(--muted); font-size: 13px; margin-bottom: 10px; }
.pal-examples { margin-bottom: 10px; }
.pal-tip { margin: 0; font-size: 12.5px; color: var(--dim); }
.pal-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 34px 16px;
  color: var(--muted);
  text-align: center;
}
.pal-empty small { color: var(--dim); font-size: 12px; }
.pal-row {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 9px 12px;
  border-radius: 10px;
  border: 1px solid transparent;
  background: transparent;
  color: var(--text);
  text-align: left;
  cursor: pointer;
  transition: background 0.12s, border-color 0.12s;
}
.pal-row .badge { flex: none; width: 46px; justify-content: center; padding: 2px 0; }
.pal-row.sel { background: rgba(63, 224, 255, 0.1); border-color: rgba(63, 224, 255, 0.3); }
.pal-main { display: flex; flex-direction: column; min-width: 0; flex: 1; line-height: 1.3; }
.pal-main b { font-size: 14px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.pal-main small { font-size: 11.5px; color: var(--dim); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-family: var(--mono); }
.pal-cmd {
  flex: none;
  max-width: 42%;
  font-family: var(--mono);
  font-size: 11.5px;
  color: #9fe8ff;
  background: rgba(63, 224, 255, 0.06);
  border: 1px solid rgba(63, 224, 255, 0.12);
  border-radius: 6px;
  padding: 2px 7px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.pal-go { color: var(--dim); display: flex; flex: none; }
.pal-row.sel .pal-go { color: var(--green); }
.pal-foot {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 9px 16px;
  border-top: 1px solid var(--line);
  font-size: 12px;
  color: var(--muted);
  background: rgba(4, 12, 18, 0.6);
  flex-wrap: wrap;
}
.pal-foot span { display: inline-flex; align-items: center; gap: 4px; }
.pal-count { margin-left: auto; color: var(--dim); font-family: var(--mono); font-size: 11px; }

.pal-enter-active, .pal-leave-active { transition: opacity 0.18s ease; }
.pal-enter-active .pal, .pal-leave-active .pal { transition: transform 0.18s ease, opacity 0.18s ease; }
.pal-enter-from, .pal-leave-to { opacity: 0; }
.pal-enter-from .pal, .pal-leave-to .pal { transform: translateY(-8px) scale(0.98); opacity: 0; }

@media (max-width: 640px) {
  .pal-overlay { padding-top: 8vh; }
  .pal-cmd { display: none; }
  .pal-row .badge { width: 42px; }
}
</style>
