/* ARK 指令终端 · 移动端 UI 验收（由 shot.py --only mobile --eval-file 执行） */
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => Array.from(root.querySelectorAll(s));
const results = [];
function check(name, cond, detail) {
  results.push({ name, ok: !!cond, detail: cond ? "" : String(detail ?? "") });
}

await sleep(600);
const nav = $(".mobile-nav");
const navRect = nav?.getBoundingClientRect();
check("底部导航可见", !!nav && getComputedStyle(nav).display !== "none" && !!navRect && navRect.width > 0 && navRect.height > 10, navRect ? `${navRect.width}x${navRect.height}` : "missing");
check("底部导航固定在视口底部", !!nav && getComputedStyle(nav).position === "fixed" && Math.abs(navRect.bottom - window.innerHeight) <= 1, navRect ? `${navRect.bottom} vs ${window.innerHeight}` : "");
check("宽屏侧栏在手机端隐藏", $(".rail")?.offsetParent === null);
check("首页无横向溢出", document.documentElement.scrollWidth - window.innerWidth <= 1, document.documentElement.scrollWidth - window.innerWidth);
check("Hero 内容完整", $(".hero h1")?.innerText.includes("方舟指令"));
const statRect = $(".stat-grid")?.getBoundingClientRect();
check("统计卡双列布局", statRect && Math.abs(statRect.width / 2 - $(".stat-card")?.getBoundingClientRect().width) < 30, statRect?.width);

$$(".mobile-nav a").find((a) => a.innerText.includes("指令")).click();
await sleep(340);
check("底部导航跳转指令库", location.hash === "#/commands", location.hash);
check("手机端指令库无横向溢出", document.documentElement.scrollWidth - window.innerWidth <= 1, document.documentElement.scrollWidth - window.innerWidth);
check("手机端指令卡片可见", $$(".cmd-card").length === 181, $$(".cmd-card").length);

check("顶栏搜索入口可见", !!$(".search-trigger") && $(".search-trigger").getBoundingClientRect().width > 40);
$(".search-trigger").click();
await sleep(220);
check("手机端可打开命令面板", !!$(".pal") && $(".pal").getBoundingClientRect().width <= window.innerWidth, $(".pal")?.getBoundingClientRect().width);
const palInput = $(".pal-input");
const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
setter.call(palInput, "麻醉箭");
palInput.dispatchEvent(new Event("input", { bubbles: true }));
await sleep(200);
check("手机端面板搜索有结果", $$(".pal-row").length > 0, $$(".pal-row").length);
palInput.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
await sleep(220);

$$(".mobile-nav a").find((a) => a.innerText.includes("物品")).click();
await sleep(340);
check("手机端物品库正常", $$(".item-card").length === 60, $$(".item-card").length);
const overflow = document.documentElement.scrollWidth - window.innerWidth;
check("手机端物品库无横向溢出", overflow <= 1, overflow);

/* v1.1.0 移动端补充检查 */
check("移动端 9 项底部导航可横向滚动且不撑破页面", $$(".mobile-nav a").length === 9 && nav.scrollWidth >= nav.clientWidth && document.documentElement.scrollWidth - window.innerWidth <= 1, `${$$(".mobile-nav a").length} links, scroll ${nav.scrollWidth}/${nav.clientWidth}`);
const topVer = $(".top-update .version-btn");
const topVerLabel = $(".top-update .vb-label");
check("移动端顶栏版本按钮可见且只显示一次版本号", !!topVer && topVer.offsetParent !== null && !!topVerLabel && getComputedStyle(topVerLabel).display === "none", topVer ? getComputedStyle(topVerLabel).display : "missing");
check("移动端顶栏搜索入口仍可见且未挤压", $(".search-trigger").getBoundingClientRect().width > 40, $(".search-trigger").getBoundingClientRect().width);
const footVisible = !!$(".site-foot") && $(".site-foot").getBoundingClientRect().height > 20;
check("移动端页脚免责声明可见", footVisible && $(".site-foot").innerText.includes("仅供个人学习与参考"));

location.hash = "#/generator";
await sleep(360);
check("移动端指令助手无横向溢出", document.documentElement.scrollWidth - window.innerWidth <= 1, document.documentElement.scrollWidth - window.innerWidth);
check("移动端新手成品为单列且卡片可见", $$(".ready-card").length === 42 && $$(".ready-card").every((c) => c.getBoundingClientRect().width <= window.innerWidth), $$(".ready-card").length);

location.hash = "#/guide";
await sleep(360);
check("移动端指南页无横向溢出", document.documentElement.scrollWidth - window.innerWidth <= 1, document.documentElement.scrollWidth - window.innerWidth);
check("移动端指南内容与表格可读", $(".guide-view").innerText.includes("如何开启单人游戏") && $(".table-wrap").getBoundingClientRect().right <= window.innerWidth + 1);

location.hash = "#/about";
await sleep(320);
check("移动端关于页无横向溢出且免责声明可见", document.documentElement.scrollWidth - window.innerWidth <= 1 && $(".about-view").innerText.includes("仅供个人学习与参考"));

const failed = results.filter((r) => !r.ok);
return { total: results.length, passed: results.length - failed.length, failed };
