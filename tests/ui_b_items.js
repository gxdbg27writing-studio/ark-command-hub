/* UI 验收 B · 物品库 / 生物库 */
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => Array.from(root.querySelectorAll(s));
const txt = (s, root = document) => ($(s, root)?.innerText ?? "").trim();
const results = [];
function check(name, cond, detail) {
  results.push({ name, ok: !!cond, detail: cond ? "" : String(detail ?? "") });
}
function setInput(el, v) {
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, v);
  el.dispatchEvent(new Event("input", { bubbles: true }));
}
const toastText = () => $$(".toast .t-txt").map((e) => e.textContent).join(" | ");

// 同 ui_a：CDP 页面无焦点，用记录型 stub 模拟已聚焦页面的剪贴板 API
const copiedLog = [];
Object.defineProperty(navigator, "clipboard", {
  configurable: true,
  value: { writeText: async (t) => { copiedLog.push(t); } },
});

/* 物品库 */
$$(".nav-item").find((a) => a.innerText.includes("物品库")).click();
await sleep(340);
check("物品库首屏 60 张卡片", $$(".item-card").length === 60, $$(".item-card").length);
check("物品库总数显示 2213", txt(".items-view .result-count").includes("2213"), txt(".items-view .result-count"));
const itemInput = $(".items-view .toolbar .input");
setInput(itemInput, "泰克步枪");
await sleep(180);
check("搜索「泰克步枪」中文名首位", txt(".item-card .ic-name") === "泰克步枪", txt(".item-card .ic-name"));
check("物品英文原名作副标", txt(".item-card .ic-en") === "Tek Rifle", txt(".item-card .ic-en"));
check("物品 gfi 指令完整", txt(".item-card .code") === "cheat gfi PrimalItem_TekRifle 1 1 0", txt(".item-card .code"));
check("物品卡片以英文原名展示 gfi 物品代码", txt(".item-card .code").includes("TekRifle"), txt(".item-card .code"));
$(".item-card .star-btn").click();
await sleep(130);
check("收藏物品后徽标 = 1", txt(".nav-badge") === "1", txt(".nav-badge"));
$(".item-card .copy-btn").click();
await sleep(220);
check("物品复制出提示且计数 = 1", toastText().includes("已复制") && txt(".top-copied b") === "1", toastText() + " / " + txt(".top-copied b"));
setInput(itemInput, "");
await sleep(130);
const sel = $(".items-view .select");
sel.value = "Weapons";
sel.dispatchEvent(new Event("change", { bubbles: true }));
await sleep(180);
const weaponTotal = Number((txt(".items-view .result-count").match(/匹配\s*(\d+)/) || [])[1] || 0);
check("物品分类 武器 首屏 60 且有加载更多", $$(".item-card").length === 60 && !!$(".load-more button") && weaponTotal > 60, weaponTotal);
$(".load-more button")?.click();
await sleep(180);
check("加载更多后卡片 = min(120, 总数)", $$(".item-card").length === Math.min(120, weaponTotal), `${$$(".item-card").length} / total ${weaponTotal}`);
$(".items-view .link-btn").click();
await sleep(130);
setInput(itemInput, "TekRifle");
await sleep(180);
check("物品可用英文代码搜索", $$(".item-card").length >= 1 && txt(".item-card").includes("泰克步枪"), $$(".item-card").length);
setInput(itemInput, "不存在的物品xyz");
await sleep(180);
check("物品无结果展示空状态", !!$(".items-view .empty"), $$(".item-card").length);
$(".items-view .empty .btn").click();
await sleep(130);
check("空状态重置恢复 60", $$(".item-card").length === 60 && txt(".items-view .result-count").includes("2213"), txt(".items-view .result-count"));

/* 生物库 */
$$(".nav-item").find((a) => a.innerText.includes("生物库")).click();
await sleep(340);
check("生物库 207 张卡片", $$(".dino-card").length === 207, $$(".dino-card").length);
const dinoInput = $(".creatures-view .toolbar .input");
setInput(dinoInput, "霸王龙");
await sleep(180);
const dinoTxt = txt(".dino-card");
check("搜索「霸王龙」首位正确", dinoTxt.includes("霸王龙") && dinoTxt.includes("Rex_Character_BP_C"), dinoTxt.slice(0, 80));
check("GMSummon 指令正确", dinoTxt.includes('cheat GMSummon "Rex_Character_BP_C" 100'), dinoTxt);
check("鞍具指令存在", dinoTxt.includes("cheat gfi RexSaddle 1 1 0"), dinoTxt);
$(".dino-card .copy-btn").click();
await sleep(200);
check("生物复制出提示", toastText().includes("已复制"), toastText());
check("生物复制写入 GMSummon 指令", copiedLog.some((t) => t.includes("GMSummon") && t.includes("Rex_Character_BP_C")), JSON.stringify(copiedLog.slice(-1)));
setInput(dinoInput, "Alpha Rex");
await sleep(180);
const alphaTxt = txt(".dino-card");
check(
  "精英生物仅野生召唤标记",
  $$(".dino-card").length === 1 &&
    alphaTxt.includes("精英") &&
    $$(".dino-card .code").every((c) => !c.innerText.includes("GMSummon")) &&
    $$(".dino-card .code").some((c) => c.innerText.includes("cheat Summon MegaRex_Character_BP_C")),
  alphaTxt.slice(0, 120),
);
setInput(dinoInput, "");
await sleep(120);
$(".creatures-view .chip-fav").click();
await sleep(180);
check("生物库只看收藏为空", $$(".dino-card").length === 0 && !!$(".creatures-view .empty"));
$(".creatures-view .chip-fav").click();
await sleep(150);

const failed = results.filter((r) => !r.ok);
return { total: results.length, passed: results.length - failed.length, failed };
