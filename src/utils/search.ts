import { combos, commands, creatures, items } from "@/data";
import type { ComboEntry, CommandEntry, CreatureEntry, ItemEntry } from "@/types";

export const norm = (q: string): string => q.trim().toLowerCase();

export function tokensOf(q: string): string[] {
  return norm(q).split(/\s+/).filter(Boolean);
}

/** 所有关键词都命中即算匹配（多词 AND） */
export function matches(search: string, tokens: string[]): boolean {
  if (!tokens.length) return true;
  for (const t of tokens) {
    if (!search.includes(t)) return false;
  }
  return true;
}

/** 简单相关度：0 完全相等 / 1 前缀 / 2 包含 / 9 不匹配 */
function score(fields: string[], token: string): number {
  let best = 9;
  for (const raw of fields) {
    const f = raw.toLowerCase();
    if (!f) continue;
    if (f === token) return 0;
    if (f.startsWith(token)) best = Math.min(best, 1);
    else if (f.includes(token)) best = Math.min(best, 2);
  }
  return best;
}

function rank<T>(list: T[], tokens: string[], fields: (x: T) => string[]): T[] {
  const head = tokens[0] ?? "";
  return list
    .map((item, i) => ({ item, i, s: score(fields(item), head) + i * 0.0001 }))
    .sort((a, b) => a.s - b.s || a.i - b.i)
    .map((x) => x.item);
}

export interface PaletteCaps {
  commands?: number;
  items?: number;
  creatures?: number;
  combos?: number;
}

export interface PaletteResults {
  commands: CommandEntry[];
  items: ItemEntry[];
  creatures: CreatureEntry[];
  combos: ComboEntry[];
  total: number;
}

/** 全局搜索：供命令面板 (Ctrl+K) 与测试使用 */
export function searchAll(q: string, caps: PaletteCaps = {}): PaletteResults {
  const tokens = tokensOf(q);
  const empty: PaletteResults = { commands: [], items: [], creatures: [], combos: [], total: 0 };
  if (!tokens.length) return empty;
  const cap = { commands: 6, items: 8, creatures: 6, combos: 3, ...caps };

  const cHits = rank(
    commands.filter((c) => matches(c.search, tokens)),
    tokens,
    (c) => [c.name, c.code],
  ).slice(0, cap.commands);
  const iHits = rank(
    items.filter((it) => matches(it.search, tokens)),
    tokens,
    (it) => [it.code, it.alias, it.name],
  ).slice(0, cap.items);
  const dHits = rank(
    creatures.filter((d) => matches(d.search, tokens)),
    tokens,
    (d) => [d.cn, d.en, d.cls],
  ).slice(0, cap.creatures);
  const qHits = rank(
    combos.filter((c) => matches(c.search, tokens)),
    tokens,
    (c) => [c.title],
  ).slice(0, cap.combos);

  return {
    commands: cHits,
    items: iHits,
    creatures: dHits,
    combos: qHits,
    total: cHits.length + iHits.length + dHits.length + qHits.length,
  };
}

export function filterCommands(q: string, cat: string, favOnly: boolean, favKeys: ReadonlySet<string>, favPrefix: string): CommandEntry[] {
  const tokens = tokensOf(q);
  return commands.filter((c) => {
    if (cat !== "all" && c.cat !== cat) return false;
    if (favOnly && !favKeys.has(`${favPrefix}:${c.id}`)) return false;
    return matches(c.search, tokens);
  });
}

export function filterItems(q: string, cat: string, favOnly: boolean, favKeys: ReadonlySet<string>, favPrefix: string): ItemEntry[] {
  const tokens = tokensOf(q);
  return items.filter((it) => {
    if (cat !== "all" && it.cat !== cat) return false;
    if (favOnly && !favKeys.has(`${favPrefix}:${it.id}`)) return false;
    return matches(it.search, tokens);
  });
}

export function filterCreatures(q: string, favOnly: boolean, favKeys: ReadonlySet<string>, favPrefix: string): CreatureEntry[] {
  const tokens = tokensOf(q);
  return creatures.filter((d) => {
    if (favOnly && !favKeys.has(`${favPrefix}:${d.id}`)) return false;
    return matches(d.search, tokens);
  });
}

export function filterCombos(q: string, favOnly: boolean, favKeys: ReadonlySet<string>, favPrefix: string): ComboEntry[] {
  const tokens = tokensOf(q);
  return combos.filter((c) => {
    if (favOnly && !favKeys.has(`${favPrefix}:${c.id}`)) return false;
    return matches(c.search, tokens);
  });
}
