import { reactive } from "vue";

export type ToastKind = "ok" | "info" | "warn";

export interface ToastItem {
  id: number;
  text: string;
  kind: ToastKind;
}

export const toasts = reactive<ToastItem[]>([]);

let seq = 0;

export function toast(text: string, kind: ToastKind = "ok", duration = 2200): void {
  const id = ++seq;
  toasts.push({ id, text, kind });
  if (toasts.length > 4) toasts.shift();
  window.setTimeout(() => {
    const idx = toasts.findIndex((t) => t.id === id);
    if (idx > -1) toasts.splice(idx, 1);
  }, duration);
}
