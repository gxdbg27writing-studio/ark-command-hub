import { reactive, watch } from "vue";
import type { SavedEntry } from "@/types";

const LS_KEY = "ark-command-hub:v1";
const MAX_RECENT = 18;

interface PersistState {
  favorites: SavedEntry[];
  recent: SavedEntry[];
  copied: number;
  sound: boolean;
}

function load(): PersistState {
  const fallback: PersistState = { favorites: [], recent: [], copied: 0, sound: true };
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<PersistState>;
    return {
      favorites: Array.isArray(parsed.favorites) ? parsed.favorites : [],
      recent: Array.isArray(parsed.recent) ? parsed.recent.slice(0, MAX_RECENT) : [],
      copied: typeof parsed.copied === "number" ? parsed.copied : 0,
      sound: typeof parsed.sound === "boolean" ? parsed.sound : true,
    };
  } catch {
    return fallback;
  }
}

export const state = reactive<PersistState>(load());

watch(
  state,
  (s) => {
    try {
      localStorage.setItem(LS_KEY, JSON.stringify(s));
    } catch {
      /* 隐身模式或配额满时忽略 */
    }
  },
  { deep: true },
);

export function isFav(key: string): boolean {
  return state.favorites.some((f) => f.key === key);
}

/** 切换收藏；返回切换后是否已收藏 */
export function toggleFav(draft: Omit<SavedEntry, "ts">): boolean {
  const idx = state.favorites.findIndex((f) => f.key === draft.key);
  if (idx > -1) {
    state.favorites.splice(idx, 1);
    return false;
  }
  state.favorites.unshift({ ...draft, ts: Date.now() });
  return true;
}

export function pushRecent(entry: SavedEntry): void {
  state.recent = [entry, ...state.recent.filter((r) => r.key !== entry.key)].slice(0, MAX_RECENT);
}

export function clearRecent(): void {
  state.recent = [];
}

export function clearFavorites(): void {
  state.favorites = [];
}

export function recordCopied(): void {
  state.copied += 1;
}

export function toggleSound(): void {
  state.sound = !state.sound;
}
