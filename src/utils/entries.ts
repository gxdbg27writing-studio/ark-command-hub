import type { CommandEntry, ComboEntry, CreatureEntry, ItemEntry, SavedEntry } from "@/types";

export type EntryDraft = Omit<SavedEntry, "ts">;

/** 指令补全 cheat 前缀；本身已是 cheat 开头（如「指令前缀」）或 enablecheats 控制台指令时不重复拼接 */
export function commandText(code: string): string {
  const trimmed = code.trim();
  return /^(cheat|enablecheats)(\s|$)/i.test(trimmed) ? trimmed : `cheat ${trimmed}`;
}

export function cmdDraft(c: CommandEntry): EntryDraft {
  return { key: `cmd:${c.id}`, type: "cmd", title: c.name, sub: c.code, cmd: commandText(c.code) };
}

export function itemDraft(it: ItemEntry): EntryDraft {
  return { key: `item:${it.id}`, type: "item", title: it.alias || it.name, sub: it.name, cmd: it.cmd };
}

export function creatureDraft(d: CreatureEntry, mode: "tame" | "wild" | "saddle" = "tame"): EntryDraft {
  const cmd =
    mode === "saddle"
      ? d.saddleCmd || d.tameCmd || d.wildCmd
      : mode === "wild"
        ? d.wildCmd
        : d.tameCmd || d.wildCmd;
  const suffix = mode === "saddle" ? " · 鞍具" : mode === "wild" ? " · 野生" : " · 已驯服";
  return { key: `creature:${d.id}`, type: "creature", title: d.cn, sub: `${d.en}${suffix}`, cmd };
}

export function comboDraft(q: ComboEntry): EntryDraft {
  return { key: `combo:${q.id}`, type: "combo", title: q.title, sub: `${q.cmds.length} 条指令`, cmd: q.fullCmd };
}

export function shortText(text: string, max = 46): string {
  return text.length > max ? `${text.slice(0, max)}…` : text;
}
