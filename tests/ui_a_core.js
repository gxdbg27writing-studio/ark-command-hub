/* UI 验收 A · 首页 / 命令面板 / 指令库 */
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
function key(el, k) {
  el.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true }));
}
const toastText = () => $$(".toast .t-txt").map((e) => e.textContent).join(" | ");

// shot.py 的 CDP 页面无法获得窗口焦点，浏览器会以 NotAllowedError 拒绝真实写剪贴板；
// 这里用记录型 stub 模拟“已聚焦页面”，既验证复制流程也校验写入内容。
const copiedLog = [];
Object.defineProperty(navigator, "clipboard", {
  configurable: true,
  value: { writeText: async (t) => { copiedLog.push(t); } },
});

await sleep(1000);

/* 首页 */
check("首页统计数字完成计数", JSON.stringify($$(".stat-card .st-num").map((e) => e.textContent.trim())) === JSON.stringify(["170", "2213", "207", "16"]), $$(".stat-card .st-num").map((e) => e.textContent.trim()));
check("首页 6 个快速入口", $$(".module").length === 6, $$(".module").length);
check("首页 12 条 FAQ", $$(".faq-item").length === 12, $$(".faq-item").length);
check("侧栏 7 个导航项", $$(".nav-item").length === 7, $$(".nav-item").length);
$(".faq-q").click();
await sleep(120);
check("FAQ 展开显示答案", $(".faq-a")?.offsetParent !== null && txt(".faq-a").includes("Tab"), txt(".faq-a").slice(0, 30));
$(".faq-q").click();
await sleep(120);
check("FAQ 再点击收起", $(".faq-a")?.offsetParent === null);

/* 命令面板 */
window.dispatchEvent(new KeyboardEvent("keydown", { key: "k", ctrlKey: true, bubbles: true }));
await sleep(220);
check("Ctrl+K 打开命令面板", !!$(".pal") && $(".pal").offsetParent !== null);
const palInput = $(".pal-input");
setInput(palInput, "god");
await sleep(180);
check("面板搜索 god 有结果", $$(".pal-row").length > 0, $$(".pal-row").length);
check("面板首条为无敌模式", txt(".pal-row").includes("无敌"), txt(".pal-row").slice(0, 40));
key(palInput, "ArrowDown");
key(palInput, "ArrowUp");
key(palInput, "Enter");
await sleep(220);
check("面板 Enter 复制出提示", toastText().includes("已复制"), toastText());
check("面板 Enter 写入正确指令", copiedLog.length === 1 && copiedLog[0].includes("god"), JSON.stringify(copiedLog));
check("复制计数 = 1", txt(".top-copied b") === "1", txt(".top-copied b"));
key(palInput, "Escape");
await sleep(480);
check("Esc 关闭命令面板", !$(".pal"));
check("最近复制出现在首页", txt(".recent-list").includes("无敌模式"), txt(".recent-list").slice(0, 60));

/* 指令库 */
$$(".nav-item").find((a) => a.innerText.includes("指令库")).click();
await sleep(320);
check("路由切到指令库", location.hash === "#/commands", location.hash);
check("指令库 170 张卡片", $$(".cmd-card").length === 170, $$(".cmd-card").length);
const cmdInput = $(".commands .toolbar .input");
setInput(cmdInput, "无敌");
await sleep(180);
check("搜索「无敌」结果相关", $$(".cmd-card").length > 0 && $$(".cmd-card").length < 170 && $$(".cmd-card").every((c) => c.innerText.includes("无敌")), $$(".cmd-card").length);
$(".commands .input-clear").click();
await sleep(120);
check("清空搜索恢复 170", $$(".cmd-card").length === 170, $$(".cmd-card").length);
$$(".cat-chips .chip").find((b) => b.innerText.includes("玩家状态")).click();
await sleep(180);
check("分类筛选 玩家状态 = 23", $$(".cmd-card").length === 23, $$(".cmd-card").length);
check("筛选条件栏出现", txt(".result-cond").includes("玩家状态"));
$(".commands .link-btn").click();
await sleep(150);
check("重置筛选恢复 170", $$(".cmd-card").length === 170);
setInput(cmdInput, "泰克 剑");
await sleep(180);
const tekCards = $$(".cmd-card");
check(
  "多关键词「泰克 剑」按 AND 命中",
  tekCards.length > 0 && tekCards.length < 20 && tekCards.every((c) => c.innerText.includes("泰克") && c.innerText.includes("剑")),
  tekCards.map((c) => c.innerText.replace(/\s+/g, " ").slice(0, 70)),
);
setInput(cmdInput, "");
await sleep(120);

const firstCard = $(".cmd-card");
firstCard.querySelector(".star-btn").click();
await sleep(130);
check("收藏后侧栏徽标 = 1", txt(".nav-badge") === "1", txt(".nav-badge"));
firstCard.querySelector(".copy-btn").click();
await sleep(220);
check("指令卡复制按钮变已复制", firstCard.querySelector(".copy-btn").innerText.includes("已复制"), firstCard.querySelector(".copy-btn").innerText);
const allCodes = $$(".cmd-card .code").map((e) => e.innerText.trim());
check(
  "全部指令卡前缀正确且不重复",
  allCodes.length === 170 && allCodes.every((c) => (c.startsWith("cheat ") || c.startsWith("enablecheats ")) && !/cheat\s+cheat/i.test(c)),
  allCodes.filter((c) => !(c.startsWith("cheat ") || c.startsWith("enablecheats ")) || /cheat\s+cheat/i.test(c)).slice(0, 3),
);
check("指令卡复制写入内容带 cheat 前缀", copiedLog.some((t) => t.startsWith("cheat ") && t.length > 6), JSON.stringify(copiedLog.slice(-2)));
setInput(cmdInput, "指令前缀");
await sleep(180);
check("「指令前缀」不出现 cheat cheat", txt(".cmd-card .code") === "cheat <指令> [参数]", txt(".cmd-card .code"));
setInput(cmdInput, "");
await sleep(120);
$(".commands .chip-fav").click();
await sleep(180);
check("只看收藏 = 1", $$(".cmd-card").length === 1, $$(".cmd-card").length);
$(".commands .chip-fav").click();
await sleep(120);

/* 深链接 + 兜底路由 */
location.hash = "#/commands?cat=dino";
await sleep(320);
check("深链接 ?cat=dino 生效 45 条", $$(".cmd-card").length === 45, $$(".cmd-card").length);
location.hash = "#/not-exist";
await sleep(320);
check("未知路由重定向首页", !!$(".hero") && location.hash === "#/", location.hash);

const failed = results.filter((r) => !r.ok);
return { total: results.length, passed: results.length - failed.length, failed };
