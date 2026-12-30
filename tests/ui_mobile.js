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
check("手机端指令卡片可见", $$(".cmd-card").length === 170, $$(".cmd-card").length);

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

const failed = results.filter((r) => !r.ok);
return { total: results.length, passed: results.length - failed.length, failed };
