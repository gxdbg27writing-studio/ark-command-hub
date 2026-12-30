import { reactive } from "vue";
import type { SavedEntry } from "@/types";
import { pushRecent, recordCopied } from "./store";
import { sfx } from "./sound";
import { toast } from "./toast";
import { shortText } from "./entries";

export type EntryDraft = Omit<SavedEntry, "ts">;

/** 手动复制面板状态：自动写剪贴板失败时兜底，保证任何环境都能复制 */
export const manualCopy = reactive({ open: false, text: "", label: "" });

export function openManualCopy(text: string, label?: string): void {
  manualCopy.text = text;
  manualCopy.label = label ?? "";
  manualCopy.open = true;
}

export function closeManualCopy(): void {
  manualCopy.open = false;
}

/** 写入剪贴板：优先 Clipboard API，失败回退 execCommand（离线/无权限/未聚焦时由调用方打开手动面板） */
export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* 回退到 execCommand */
  }
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.top = "-1000px";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    ta.setSelectionRange(0, text.length);
    const ok = document.execCommand("copy");
    ta.remove();
    return ok;
  } catch {
    return false;
  }
}

export function useCopy() {
  async function copy(text: string, entry?: EntryDraft, label?: string): Promise<boolean> {
    const ok = await copyText(text);
    if (!ok) {
      sfx.error();
      openManualCopy(text, label);
      toast("无法自动写入剪贴板，已打开手动复制面板", "info", 2600);
      return false;
    }
    recordCopied();
    if (entry) pushRecent({ ...entry, ts: Date.now() });
    sfx.copy();
    toast(`已复制 · ${label ?? shortText(text)}`, "ok");
    return true;
  }
  return { copy };
}
