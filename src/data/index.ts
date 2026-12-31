import raw from "@/data/ark-data.json";
import { supplementalCommands } from "@/data/supplemental-commands";
import type {
  AttrEntry,
  CatMeta,
  CmdCat,
  CommandEntry,
  ComboEntry,
  CreatureEntry,
  FaqEntry,
  GlossaryEntry,
  ItemEntry,
} from "@/types";

interface RawQuick {
  title: string;
  desc: string;
  cmds: string[];
}

const rawCmds = raw.cmds as unknown as string[][];
const rawItems = raw.items as unknown as string[][];
const rawDinos = raw.dinos as unknown as string[][];
const rawQuick = raw.quick as unknown as RawQuick[];
const rawFaq = raw.faq as unknown as string[][];
const rawGlossary = raw.glossary as unknown as string[][];
const rawAttr = raw.attr as unknown as string[][];

/** 指令大类：与旧版数据 key 一一对应 */
export const CMD_CATS: CatMeta[] = [
  { key: "base", label: "基础 / 权限", en: "CORE", icon: "shield", tint: "#35e0ff" },
  { key: "player", label: "玩家状态", en: "SURVIVOR", icon: "heart", tint: "#52f2a5" },
  { key: "move", label: "移动 / 传送", en: "MOBILITY", icon: "bolt", tint: "#ffb545" },
  { key: "xp", label: "经验 / 加点", en: "PROGRESS", icon: "spark", tint: "#b07cff" },
  { key: "item", label: "物品 / 装备", en: "GEAR", icon: "box", tint: "#ff8a5c" },
  { key: "dino", label: "生物 / 驯服", en: "CREATURES", icon: "paw", tint: "#ff6b9d" },
  { key: "world", label: "世界 / 环境", en: "WORLD", icon: "globe", tint: "#4dd0e1" },
  { key: "tribe", label: "建筑 / 部落", en: "TRIBE", icon: "layers", tint: "#9ccc65" },
  { key: "server", label: "服务器管理", en: "SERVER", icon: "server", tint: "#ff5d6c" },
];

export const CMD_CAT_LABEL: Record<CmdCat, string> = CMD_CATS.reduce(
  (acc, c) => ({ ...acc, [c.key]: c.label }),
  {} as Record<CmdCat, string>,
);

export const ITEM_CATS: Record<string, string> = {
  Ammunition: "弹药",
  Armor: "护甲",
  Artifacts: "神器 / 战利品",
  Attachments: "配件",
  "Chibi Pets": "奇比宠物",
  Consumables: "消耗品",
  Dyes: "染料",
  Eggs: "蛋",
  Emotes: "表情",
  Farming: "农家肥",
  Hairstyles: "发型",
  Recipes: "配方",
  Resources: "资源",
  Saddles: "鞍具",
  Seeds: "种子",
  Skins: "皮肤",
  Structures: "建筑",
  Tools: "工具",
  Trophy: "奖杯",
  Weapons: "武器",
};

/** 物品分类在界面中的展示顺序 */
export const ITEM_CAT_ORDER: string[] = [
  "Weapons",
  "Armor",
  "Tools",
  "Ammunition",
  "Consumables",
  "Resources",
  "Saddles",
  "Structures",
  "Attachments",
  "Seeds",
  "Farming",
  "Recipes",
  "Artifacts",
  "Trophy",
  "Eggs",
  "Skins",
  "Hairstyles",
  "Emotes",
  "Dyes",
  "Chibi Pets",
];

const baseCommands: CommandEntry[] = rawCmds.map((c, i) => {
  const cat = c[0] as CmdCat;
  const name = c[1] ?? "";
  const code = c[2] ?? "";
  const desc = c[3] ?? "";
  const tag = c[4] ?? "";
  return {
    id: `c${i}`,
    cat,
    name,
    code,
    desc,
    tag,
    search: [name, code, desc, tag, CMD_CAT_LABEL[cat] ?? "", cat].join(" ").toLowerCase(),
  };
});

/** 取指令首词作为去重键（忽略大小写与 <参数> 占位符） */
function cmdKey(code: string): string {
  return code.trim().split(/\s+/)[0]?.replace(/^cheat$/i, "").toLowerCase() ?? "";
}

/** 合并联网补充指令，按首词去重，避免与旧数据重复 */
export const commands: CommandEntry[] = (() => {
  const seen = new Set(baseCommands.map((c) => cmdKey(c.code)));
  const merged = [...baseCommands];
  for (const s of supplementalCommands) {
    const key = cmdKey(s.code);
    if (seen.has(key)) continue;
    seen.add(key);
    merged.push(s);
  }
  return merged;
})();

export const supplementalCount = commands.length - baseCommands.length;

export const items: ItemEntry[] = rawItems.map((it, i) => {
  const [cat, name, code, alias] = it;
  return {
    id: `i${i}`,
    cat,
    name,
    alias: alias ?? "",
    code,
    cmd: `cheat gfi ${code} 1 1 0`,
    search: [name, alias ?? "", code, ITEM_CATS[cat] ?? cat, cat, "gfi 物品"].join(" ").toLowerCase(),
  };
});

export const creatures: CreatureEntry[] = rawDinos.map((d, i) => {
  const [cn, en, cls, saddle, note] = d;
  const kind: "summon" | "gmsummon" = note === "summon" ? "summon" : "gmsummon";
  const hasSaddle = !!saddle && saddle !== "-";
  return {
    id: `d${i}`,
    cn,
    en,
    cls,
    saddle: hasSaddle ? saddle : "",
    kind,
    tameCmd: kind === "gmsummon" ? `cheat GMSummon "${cls}" 100` : "",
    wildCmd: `cheat Summon ${cls}`,
    saddleCmd: hasSaddle ? `cheat gfi ${saddle} 1 1 0` : "",
    search: [cn, en, cls, saddle, "gmsummon summon 召唤 驯服 生物 恐龙"].join(" ").toLowerCase(),
  };
});

export const combos: ComboEntry[] = rawQuick.map((q, i) => ({
  id: `q${i}`,
  title: q.title,
  desc: q.desc,
  cmds: q.cmds,
  fullCmd: q.cmds.join("\n"),
  search: [q.title, q.desc, ...q.cmds].join(" ").toLowerCase(),
}));

export const glossary: GlossaryEntry[] = rawGlossary.map((g) => ({
  en: g[0],
  zh: g[1],
  note: g[2] ?? "",
}));

export const attrs: AttrEntry[] = rawAttr.map((a) => ({ en: a[0], zh: a[1] }));

export const faqs: FaqEntry[] = rawFaq.map((f) => ({ q: f[0], a: f[1] }));

export const stats = {
  commands: commands.length,
  items: items.length,
  creatures: creatures.length,
  combos: combos.length,
};

/** 每个大类的指令数量 */
export const cmdCountByCat: Record<string, number> = commands.reduce<Record<string, number>>((acc, c) => {
  acc[c.cat] = (acc[c.cat] ?? 0) + 1;
  return acc;
}, {});

/** 每个物品分类的数量 */
export const itemCountByCat: Record<string, number> = items.reduce<Record<string, number>>((acc, it) => {
  acc[it.cat] = (acc[it.cat] ?? 0) + 1;
  return acc;
}, {});

/** 物品分类按展示顺序排列（带数量） */
export const itemCatList: { key: string; label: string; count: number }[] = ITEM_CAT_ORDER.filter(
  (k) => itemCountByCat[k],
).map((k) => ({ key: k, label: ITEM_CATS[k] ?? k, count: itemCountByCat[k] }));
