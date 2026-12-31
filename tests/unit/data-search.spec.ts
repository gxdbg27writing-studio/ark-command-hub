import { describe, expect, it } from "vitest";
import {
  attrs,
  cmdCountByCat,
  commands,
  combos,
  creatures,
  faqs,
  glossary,
  items,
  ITEM_CAT_ORDER,
  itemCatList,
  stats,
} from "@/data";
import { filterCommands, filterCreatures, filterCombos, filterItems, matches, norm, searchAll, tokensOf } from "@/utils/search";
import { cmdDraft, comboDraft, commandText, creatureDraft, itemDraft, shortText } from "@/utils/entries";

describe("内嵌数据完整性", () => {
  it("核心统计数量与旧版交付一致", () => {
    expect(stats).toEqual({ commands: 181, items: 2213, creatures: 207, combos: 16 });
  });

  it("指令：id 唯一、名称/代码/说明齐全、分类计数合计等于总数", () => {
    expect(new Set(commands.map((c) => c.id)).size).toBe(commands.length);
    for (const c of commands) {
      expect(c.name.trim(), c.id).not.toBe("");
      expect(c.code.trim(), c.id).not.toBe("");
      expect(c.desc.trim(), c.id).not.toBe("");
      expect(c.search).toContain(c.name.toLowerCase());
    }
    const sum = Object.values(cmdCountByCat).reduce((a, b) => a + b, 0);
    expect(sum).toBe(181);
    expect(cmdCountByCat.player).toBe(26);
    expect(cmdCountByCat.dino).toBe(48);
  });

  it("指令：不存在重复补前缀问题，enablecheats 是唯一独立控制台指令", () => {
    const standalone = commands.filter((c) => /^enablecheats\b/i.test(c.code.trim()));
    expect(standalone).toHaveLength(1);
    expect(standalone[0].name).toBe("获得管理员权限");
    expect(commands.some((c) => /cheat\s+cheat/i.test(c.code))).toBe(false);
  });

  it("物品：2213 件全部有中文名且 gfi 指令格式统一", () => {
    expect(items).toHaveLength(2213);
    for (const it of items) {
      expect(it.name.trim(), it.id).not.toBe("");
      expect(it.code.trim(), it.id).not.toBe("");
      expect(it.cmd, it.id).toBe(`cheat gfi ${it.code} 1 1 0`);
    }
    const tek = items.find((i) => i.alias === "泰克步枪");
    expect(tek).toBeTruthy();
    expect(tek!.name).toBe("Tek Rifle");
    expect(tek!.code).toBe("PrimalItem_TekRifle");
    // 每个分类都在展示顺序表中
    for (const it of items) expect(ITEM_CAT_ORDER, it.cat).toContain(it.cat);
    expect(itemCatList.reduce((a, c) => a + c.count, 0)).toBe(2213);
  });

  it("生物：207 种；精英类只有野生召唤，普通类有 GMSummon + Summon + 鞍具", () => {
    expect(creatures).toHaveLength(207);
    const alpha = creatures.find((d) => d.en === "Alpha Rex");
    expect(alpha).toBeTruthy();
    expect(alpha!.kind).toBe("summon");
    expect(alpha!.tameCmd).toBe("");
    expect(alpha!.wildCmd).toBe("cheat Summon MegaRex_Character_BP_C");
    const rex = creatures.find((d) => d.en === "Rex");
    expect(rex).toBeTruthy();
    expect(rex!.kind).toBe("gmsummon");
    expect(rex!.tameCmd).toBe('cheat GMSummon "Rex_Character_BP_C" 100');
    expect(rex!.saddleCmd).toBe("cheat gfi RexSaddle 1 1 0");
    for (const d of creatures) {
      expect(d.cn.trim(), d.en).not.toBe("");
      expect(d.cls.trim(), d.en).not.toBe("");
      expect(d.wildCmd, d.en).toBe(`cheat Summon ${d.cls}`);
    }
  });

  it("连招 / FAQ / 词典 / 属性数量正确且内容完整", () => {
    expect(combos).toHaveLength(16);
    for (const cb of combos) {
      expect(cb.title.trim()).not.toBe("");
      expect(cb.cmds.length).toBeGreaterThan(0);
      expect(cb.fullCmd).toBe(cb.cmds.join("\n"));
    }
    expect(combos[0].title).toContain("懒人三合一");
    expect(combos[0].cmds.length).toBeGreaterThanOrEqual(3);
    expect(faqs).toHaveLength(12);
    for (const f of faqs) {
      expect(f.q.trim()).not.toBe("");
      expect(f.a.trim()).not.toBe("");
    }
    expect(glossary).toHaveLength(23);
    for (const g of glossary) {
      expect(g.en.trim()).not.toBe("");
      expect(g.zh.trim()).not.toBe("");
    }
    expect(attrs).toHaveLength(12);
    expect(attrs.map((a) => a.en)).toContain("MeleeDamageMultiplier");
  });
});

describe("搜索与排序", () => {
  it("tokensOf / norm：大小写归一、多关键词拆分", () => {
    expect(norm("  GMSummon  ")).toBe("gmsummon");
    expect(tokensOf("  泰克   剑 ")).toEqual(["泰克", "剑"]);
    expect(tokensOf("   ")).toEqual([]);
  });

  it("matches：多关键词必须全部命中（AND）", () => {
    expect(matches("tek sword 泰克剑", ["泰克", "剑"])).toBe(true);
    expect(matches("tek sword 泰克剑", ["泰克", "弓"])).toBe(false);
    expect(matches("任意", [])).toBe(true);
  });

  it("filterCommands：中文名 / 英文代码 / 分类 / 只看收藏", () => {
    const god = filterCommands("无敌", "all", false, new Set(), "cmd");
    expect(god.length).toBeGreaterThan(0);
    expect(god.length).toBeLessThan(commands.length);
    expect(god.some((c) => c.code === "god")).toBe(true);
    expect(filterCommands("", "player", false, new Set(), "cmd")).toHaveLength(26);
    expect(filterCommands("", "dino", false, new Set(), "cmd")).toHaveLength(48);
    expect(filterCommands("god", "all", false, new Set(), "cmd").every((c) => c.search.includes("god"))).toBe(true);
    const fav = new Set(["cmd:c0"]);
    const onlyFav = filterCommands("", "all", true, fav, "cmd");
    expect(onlyFav.map((c) => c.id)).toEqual(["c0"]);
    const tek = filterCommands("泰克 剑", "all", false, new Set(), "cmd");
    expect(tek.length).toBeGreaterThan(0);
    expect(tek.length).toBeLessThan(20);
    for (const c of tek) {
      expect(c.search).toContain("泰克");
      expect(c.search).toContain("剑");
    }
  });

  it("filterItems：中文名 / 英文原名 / 代码 / 分类 / 收藏", () => {
    const rifle = filterItems("泰克步枪", "all", false, new Set(), "item");
    expect(rifle[0].alias).toBe("泰克步枪");
    expect(rifle[0].name).toBe("Tek Rifle");
    expect(filterItems("TekRifle", "all", false, new Set(), "item").some((i) => i.alias === "泰克步枪")).toBe(true);
    const weapons = filterItems("", "Weapons", false, new Set(), "item");
    expect(weapons.length).toBeGreaterThan(60);
    expect(weapons.every((i) => i.cat === "Weapons")).toBe(true);
    const fav = new Set([`item:${rifle[0].id}`]);
    expect(filterItems("", "all", true, fav, "item")).toHaveLength(1);
    expect(filterItems("不存在的物品xyz", "all", false, new Set(), "item")).toHaveLength(0);
  });

  it("filterCreatures / filterCombos：关键词、精英、收藏", () => {
    const rex = filterCreatures("霸王龙", false, new Set(), "creature");
    expect(rex[0].en).toBe("Rex");
    const alpha = filterCreatures("Alpha Rex", false, new Set(), "creature");
    expect(alpha).toHaveLength(1);
    expect(alpha[0].kind).toBe("summon");
    expect(filterCreatures("", true, new Set(["creature:d0"]), "creature").map((d) => d.id)).toEqual(["d0"]);
    expect(filterCombos("懒人", false, new Set(), "combo")[0].title).toContain("懒人三合一");
    expect(filterCombos("不存在xyz", false, new Set(), "combo")).toHaveLength(0);
    expect(filterCombos("", true, new Set(["combo:q15"]), "combo").map((c) => c.id)).toEqual(["q15"]);
  });

  it("searchAll：跨类型搜索与相关度排序、每类上限", () => {
    expect(searchAll("   ").total).toBe(0);
    const god = searchAll("god");
    expect(god.commands[0].name).toBe("无敌模式");
    expect(god.total).toBeGreaterThan(0);
    const tek = searchAll("泰克步枪");
    expect(tek.items[0].alias).toBe("泰克步枪");
    const ana = searchAll("麻醉箭");
    expect(ana.items.length).toBeGreaterThan(0);
    expect(ana.items.some((i) => i.alias === "麻醉箭")).toBe(true);
    const rex = searchAll("霸王龙");
    expect(rex.creatures[0].en).toBe("Rex");
    const combo = searchAll("懒人三合一");
    expect(combo.combos[0].title).toContain("懒人三合一");
    const capped = searchAll("泰克", { items: 2 });
    expect(capped.items.length).toBeLessThanOrEqual(2);
    const all = searchAll("泰");
    expect(all.commands.length).toBeLessThanOrEqual(6);
    expect(all.items.length).toBeLessThanOrEqual(8);
    expect(all.creatures.length).toBeLessThanOrEqual(6);
    expect(all.combos.length).toBeLessThanOrEqual(3);
    expect(all.total).toBe(all.commands.length + all.items.length + all.creatures.length + all.combos.length);
    expect(searchAll("不存在的词xyz").total).toBe(0);
  });
});

describe("指令文本与收藏草稿", () => {
  it("commandText：普通指令补 cheat，前缀不重复，enablecheats 保持原样", () => {
    expect(commandText("god")).toBe("cheat god");
    expect(commandText("  god  ")).toBe("cheat god");
    expect(commandText("cheat god")).toBe("cheat god");
    expect(commandText("cheat <指令> [参数]")).toBe("cheat <指令> [参数]");
    expect(commandText("enablecheats <管理员密码>")).toBe("enablecheats <管理员密码>");
    expect(commandText("EnableCheats 123")).toBe("EnableCheats 123");
    expect(commandText("cheat")).toBe("cheat");
    expect(commandText("cheater")).toBe("cheat cheater");
  });

  it("全部指令经过 commandText 后都不会出现 cheat cheat", () => {
    for (const c of commands) {
      const t = commandText(c.code);
      expect(t, c.name).not.toMatch(/cheat\s+cheat/i);
      expect(t.startsWith("cheat ") || t.startsWith("enablecheats"), c.name).toBe(true);
    }
  });

  it("各类收藏草稿字段正确，精英生物不提供已驯服草稿", () => {
    const c0 = commands[0];
    const cd = cmdDraft(c0);
    expect(cd.key).toBe(`cmd:${c0.id}`);
    expect(cd.cmd).toBe(commandText(c0.code));
    const tek = items.find((i) => i.alias === "泰克步枪")!;
    expect(itemDraft(tek)).toMatchObject({ key: `item:${tek.id}`, type: "item", title: "泰克步枪", sub: "Tek Rifle", cmd: "cheat gfi PrimalItem_TekRifle 1 1 0" });
    const rex = creatures.find((d) => d.en === "Rex")!;
    expect(creatureDraft(rex, "tame").cmd).toBe('cheat GMSummon "Rex_Character_BP_C" 100');
    expect(creatureDraft(rex, "wild").cmd).toBe("cheat Summon Rex_Character_BP_C");
    expect(creatureDraft(rex, "saddle").cmd).toBe("cheat gfi RexSaddle 1 1 0");
    const alpha = creatures.find((d) => d.en === "Alpha Rex")!;
    expect(creatureDraft(alpha, "tame").cmd).toBe("cheat Summon MegaRex_Character_BP_C");
    expect(creatureDraft(alpha, "saddle").cmd).toBe("cheat Summon MegaRex_Character_BP_C");
    const q = comboDraft(combos[0]);
    expect(q.cmd).toBe(combos[0].fullCmd);
    expect(q.sub).toBe(`${combos[0].cmds.length} 条指令`);
  });

  it("shortText：超长截断并加省略号", () => {
    expect(shortText("abc", 10)).toBe("abc");
    expect(shortText("abcdefghij", 5)).toBe("abcde…");
    expect(shortText("abcdefghij", 10)).toBe("abcdefghij");
  });
});
