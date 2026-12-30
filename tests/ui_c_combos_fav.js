/* UI 验收 C · 连招库 / 词典 / 收藏夹 / 持久化 / 音效开关 */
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

/* 连招库 */
$$(".nav-item").find((a) => a.innerText.includes("连招库")).click();
await sleep(340);
check("连招库 16 张卡片", $$(".combo-card").length === 16, $$(".combo-card").length);
const firstCombo = $(".combo-card");
check("连招标题正确", txt(".cb-title", firstCombo).includes("懒人三合一"), txt(".cb-title", firstCombo));
check("连招包含多条指令行", $$(".cb-line", firstCombo).length >= 3, $$(".cb-line", firstCombo).length);
firstCombo.querySelector(".cb-head .copy-btn").click();
await sleep(220);
check("复制整段连招提示", toastText().includes("已复制") && firstCombo.querySelector(".cb-head .copy-btn").innerText.includes("已复制"), firstCombo.querySelector(".cb-head .copy-btn").innerText);
firstCombo.querySelector(".cb-line .copy-btn").click();
await sleep(180);
check("连招单行复制提示", toastText().includes("已复制"), toastText());
check("整段复制包含全部指令行", copiedLog[0].split("\n").length >= 3 && copiedLog[1].split("\n").length === 1, JSON.stringify(copiedLog.slice(0, 2)));
firstCombo.querySelector(".star-btn").click();
await sleep(130);
check("收藏连招后徽标 = 1", txt(".nav-badge") === "1", txt(".nav-badge"));
setInput($(".combos-view .toolbar .input"), "不存在xyz");
await sleep(180);
check("连招无结果展示空状态", !!$(".combos-view .empty"));
$(".combos-view .empty .btn").click();
await sleep(150);
check("连招重置恢复 16", $$(".combo-card").length === 16, $$(".combo-card").length);

/* 词典 */
$$(".nav-item").find((a) => a.innerText.includes("词典")).click();
await sleep(340);
check("词典 23 行参数", $$(".gl-table .gl-row:not(.gl-head)").length === 23, $$(".gl-table .gl-row").length);
check("LevelUp 属性 12 个", $$(".attr-card").length === 12, $$(".attr-card").length);
setInput($(".glossary-view .toolbar .input"), "Tier");
await sleep(180);
check("词典搜索 Tier 命中 1 行", $$(".gl-table .gl-row:not(.gl-head)").length === 1, $$(".gl-table .gl-row:not(.gl-head)").length);
$(".glossary-view .input-clear").click();
await sleep(120);

/* 指令库再收藏一条指令（供收藏夹多类型验证） */
$$(".nav-item").find((a) => a.innerText.includes("指令库")).click();
await sleep(340);
$(".cmd-card .star-btn").click();
await sleep(130);
$(".cmd-card .copy-btn").click();
await sleep(200);
check("累计收藏徽标 = 2", txt(".nav-badge") === "2", txt(".nav-badge"));

/* 收藏夹 */
$$(".nav-item").find((a) => a.innerText.includes("收藏")).click();
await sleep(340);
check("收藏夹显示 2 条", $$(".fav-card").length === 2, $$(".fav-card").length);
check("收藏夹含连招与指令类型", $$(".fav-card.combo").length === 1 && $$(".fav-card.cmd").length === 1);
check("收藏夹连招内容为多行", txt(".fav-card.combo .fv-cmd").split("\n").length >= 3, txt(".fav-card.combo .fv-cmd"));
$(".fav-card .copy-btn").click();
await sleep(200);
check("收藏夹可复制", toastText().includes("已复制"), toastText());
$(".fav-card.combo .star-btn").click();
await sleep(160);
check("收藏夹移除连招后剩 1 条", $$(".fav-card").length === 1 && $$(".fav-card.cmd").length === 1, $$(".fav-card").length);

/* 清空收藏两步确认 */
$(".fav-toolbar .btn").click();
await sleep(100);
check("清空收藏第一次点击进入确认态", txt(".fav-toolbar .btn").includes("再点一次"), txt(".fav-toolbar .btn"));
$(".fav-toolbar .btn").click();
await sleep(160);
check("再点一次清空收藏", $$(".fav-card").length === 0 && !!$(".fav-empty"), $$(".fav-card").length);

/* 音效开关 */
const beforeOn = $(".topbar .icon-btn").classList.contains("on");
$(".topbar .icon-btn").click();
await sleep(160);
check("音效开关可切换", $(".topbar .icon-btn").classList.contains("on") !== beforeOn);

/* 持久化 */
const saved = JSON.parse(localStorage.getItem("ark-command-hub:v1") || "{}");
check("localStorage 持久化收藏（清空后为 0）", Array.isArray(saved.favorites) && saved.favorites.length === 0, saved.favorites?.length);
check("localStorage 持久化最近复制", Array.isArray(saved.recent) && saved.recent.length >= 2, saved.recent?.length);
check("localStorage 持久化复制次数 >= 4", saved.copied >= 4, saved.copied);
check("localStorage 持久化音效开关", saved.sound === $(".topbar .icon-btn").classList.contains("on"), saved.sound);

/* 首页最近复制已记录 */
$$(".nav-item").find((a) => a.innerText.includes("终端")).click();
await sleep(340);
check("首页最近复制列表非空", $$(".recent-row").length >= 2, $$(".recent-row").length);

const failed = results.filter((r) => !r.ok);
return { total: results.length, passed: results.length - failed.length, failed };
