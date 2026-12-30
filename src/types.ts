export type CmdCat = "base" | "player" | "move" | "xp" | "item" | "dino" | "world" | "tribe" | "server";

export interface CommandEntry {
  id: string;
  cat: CmdCat;
  name: string;
  code: string;
  desc: string;
  /** 平台标注：仅 PC / ASA / 空 */
  tag: string;
  /** 小写检索串 */
  search: string;
}

export interface ItemEntry {
  id: string;
  cat: string;
  name: string;
  alias: string;
  code: string;
  /** 复制用完整指令 cheat gfi ... */
  cmd: string;
  search: string;
}

export interface CreatureEntry {
  id: string;
  cn: string;
  en: string;
  cls: string;
  saddle: string;
  /** summon = 仅野生召唤（精英类） */
  kind: "summon" | "gmsummon";
  tameCmd: string;
  wildCmd: string;
  saddleCmd: string;
  search: string;
}

export interface ComboEntry {
  id: string;
  title: string;
  desc: string;
  cmds: string[];
  /** 多行合并，一键复制全部 */
  fullCmd: string;
  search: string;
}

export interface GlossaryEntry {
  en: string;
  zh: string;
  note: string;
}

export interface AttrEntry {
  en: string;
  zh: string;
}

export interface FaqEntry {
  q: string;
  a: string;
}

export type FavType = "cmd" | "item" | "creature" | "combo";

export interface SavedEntry {
  key: string;
  type: FavType;
  title: string;
  sub: string;
  cmd: string;
  ts: number;
}

export interface CatMeta {
  key: CmdCat;
  label: string;
  en: string;
  icon: string;
  tint: string;
}
