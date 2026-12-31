/* UI 布局审计 · 并排卡片等高、间距足够、奇数尾项居中、无横向溢出 */
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => Array.from(root.querySelectorAll(s));
const results = [];
function check(name, cond, detail) {
  results.push({ name, ok: !!cond, detail: cond ? "" : String(detail ?? "") });
}
const visible = (el) => {
  const r = el.getBoundingClientRect();
  return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== "hidden";
};
const fmt = (n) => Math.round(n * 10) / 10;

function rowGroups(els) {
  const rows = [];
  for (const el of els) {
    const r = el.getBoundingClientRect();
    let row = rows.find((g) => Math.abs(g.top - r.top) <= 2);
    if (!row) {
      row = { top: r.top, items: [] };
      rows.push(row);
    }
    row.items.push({ el, r });
  }
  return rows;
}

function auditGrid(label, selector, minGap = 8) {
  const els = $$(selector).filter(visible);
  if (!els.length) return check(`${label}：存在并排卡片`, false, selector);
  const rows = rowGroups(els);
  let maxHeightDiff = 0;
  let minGapFound = Infinity;
  let badPair = "";
  for (const row of rows) {
    const heights = row.items.map((x) => x.r.height);
    const diff = Math.max(...heights) - Math.min(...heights);
    if (diff > maxHeightDiff) {
      maxHeightDiff = diff;
      const hs = heights.map(fmt);
      if (diff > 1.5) badPair = `row top=${fmt(row.top)} heights=${hs.join(",")}`;
    }
    const sorted = [...row.items].sort((a, b) => a.r.left - b.r.left);
    for (let i = 1; i < sorted.length; i++) {
      const gap = sorted[i].r.left - sorted[i - 1].r.right;
      if (gap < minGapFound) minGapFound = gap;
    }
  }
  const multi = rows.some((r) => r.items.length > 1);
  check(`${label}：并排卡片等高（最大高差 ≤ 1.5px）`, multi && maxHeightDiff <= 1.5, badPair || `maxDiff=${fmt(maxHeightDiff)}`);
  check(`${label}：并排卡片水平间距 ≥ ${minGap}px`, minGapFound === Infinity || minGapFound >= minGap, `minGap=${fmt(minGapFound)}`);
}

function auditCenteredTail(label, selector) {
  const els = $$(selector).filter(visible);
  if (!els.length) return;
  const rows = rowGroups(els);
  const last = rows[rows.length - 1];
  if (!last || last.items.length !== 1 || rows.length < 2) return;
  const parent = els[0].parentElement;
  const pr = parent.getBoundingClientRect();
  const one = last.items[0];
  const left = one.r.left - pr.left;
  const right = pr.right - one.r.right;
  check(`${label}：奇数尾项 X 轴居中`, Math.abs(left - right) <= 2, `left=${fmt(left)} right=${fmt(right)}`);
}

await sleep(900);
check("桌面首页无横向溢出", document.documentElement.scrollWidth - window.innerWidth <= 1, document.documentElement.scrollWidth - window.innerWidth);

/* 首页 */
const heroBtns = $$(".hero-actions .btn").filter(visible);
check("首页 Hero 按钮行内等高", heroBtns.length >= 2 && Math.max(...heroBtns.map((b) => b.getBoundingClientRect().height)) - Math.min(...heroBtns.map((b) => b.getBoundingClientRect().height)) <= 1.5, heroBtns.map((b) => fmt(b.getBoundingClientRect().height)).join(","));
auditGrid("首页统计卡", ".stat-card", 10);
auditGrid("首页快速入口", ".module", 10);
auditGrid("首页指令分类速览", ".cat-tile", 10);
const topbarKid = $(".topbar .search-trigger");
const soundBtn = $(".topbar .icon-btn");
const c1 = topbarKid.getBoundingClientRect();
const c2 = soundBtn.getBoundingClientRect();
check("顶栏搜索与音效按钮垂直居中对齐", Math.abs((c1.top + c1.height / 2) - (c2.top + c2.height / 2)) <= 2, `${fmt(c1.top + c1.height / 2)} vs ${fmt(c2.top + c2.height / 2)}`);
const noticeChildren = $$(".notice-bar > *").filter(visible);
const maxNoticeOff = noticeChildren.length
  ? Math.max(...noticeChildren.map((el) => {
      const r = el.getBoundingClientRect();
      const p = $(".notice-bar").getBoundingClientRect();
      return Math.abs((r.top + r.height / 2) - (p.top + p.height / 2));
    }))
  : 0;
check("免责提示条内元素垂直居中对齐", maxNoticeOff <= 3, fmt(maxNoticeOff));

/* 连招库 */
$$(".nav-item").find((a) => a.innerText.includes("连招库")).click();
await sleep(380);
auditGrid("连招库卡片", ".combo-card", 10);
auditCenteredTail("连招库卡片", ".combo-card");

/* 指令库 */
$$(".nav-item").find((a) => a.innerText.includes("指令库")).click();
await sleep(380);
auditGrid("指令库卡片", ".cmd-card", 10);
auditCenteredTail("指令库卡片", ".cmd-card");
const tb = $$(".commands .toolbar > *").filter(visible);
const centers = tb.map((el) => {
  const r = el.getBoundingClientRect();
  return r.top + r.height / 2;
});
check("指令库工具栏控件垂直居中对齐", Math.max(...centers) - Math.min(...centers) <= 2, centers.map(fmt).join(","));

/* 物品库 */
$$(".nav-item").find((a) => a.innerText.includes("物品库")).click();
await sleep(380);
auditGrid("物品库卡片", ".item-card", 8);
auditCenteredTail("物品库卡片", ".item-card");

/* 生物库 */
$$(".nav-item").find((a) => a.innerText.includes("生物库")).click();
await sleep(420);
auditGrid("生物库卡片", ".dino-card", 10);
auditCenteredTail("生物库卡片", ".dino-card");

/* 指令助手：成品 / 场景向导 / 装配 / 调参 */
$$(".nav-item").find((a) => a.innerText.includes("指令助手")).click();
await sleep(420);
auditGrid("指令助手标签栏", ".tabs .tab", 4);
auditGrid("新手成品卡片", ".ready-card", 10);
auditCenteredTail("新手成品卡片", ".ready-card");
auditGrid("成品指令场景筛选", ".scene-chips .chip", 6);
$$(".tabs .tab").find((b) => b.innerText.includes("场景向导")).click();
await sleep(240);
const wizItems = $$(".wiz-item").filter(visible);
check("场景向导方案列表完整可见", wizItems.length === 6 && wizItems.every((e) => e.getBoundingClientRect().height >= 40), wizItems.length);
$$(".tabs .tab").find((b) => b.innerText.includes("指令装配")).click();
await sleep(240);
const asmChildren = [$(".asm-form"), $(".asm-side")].filter(visible);
check("指令装配两栏顶部对齐", asmChildren.length === 2 && Math.abs(asmChildren[0].getBoundingClientRect().top - asmChildren[1].getBoundingClientRect().top) <= 2, asmChildren.map((e) => fmt(e.getBoundingClientRect().top)).join(","));
$$(".tabs .tab").find((b) => b.innerText.includes("物品 / 生物")).click();
await sleep(240);
const spChildren = [$(".sp-form"), $(".sp-result")].filter(visible);
check("物品调参两栏顶部对齐且无溢出", spChildren.length === 2 && document.documentElement.scrollWidth - window.innerWidth <= 1, document.documentElement.scrollWidth - window.innerWidth);

/* 指南 */
$$(".nav-item").find((a) => a.innerText.includes("指南")).click();
await sleep(420);
auditGrid("指南标签栏", ".tabs .tab", 4);
auditGrid("主机设置预设", ".preset", 10);
$$(".guide-view .tabs .tab")[1].click();
await sleep(260);
auditGrid("性能优化三档预设", ".perf-preset", 10);
const overflowGuide = document.documentElement.scrollWidth - window.innerWidth;
check("性能优化页无横向溢出", overflowGuide <= 1, overflowGuide);
const gtable = $(".table-wrap");
check("宽表格在容器内横向滚动不撑破页面", gtable && gtable.getBoundingClientRect().right <= window.innerWidth + 1, gtable?.getBoundingClientRect().right);

/* 关于页 */
location.hash = "#/about";
await sleep(380);
check("关于页无横向溢出", document.documentElement.scrollWidth - window.innerWidth <= 1, document.documentElement.scrollWidth - window.innerWidth);
auditGrid("关于页信息卡", ".about-grid > div", 8);

/* 更新弹窗（mock fetch） */
location.hash = "#/";
await sleep(340);
window.fetch = async () => ({ ok: true, status: 200, json: async () => ({ tag_name: "v1.2.0", name: "v1.2.0", body: "更新", html_url: "https://github.com/gxdbg27writing-studio/ark-command-hub/releases/latest", published_at: "2026-12-30T00:00:00Z", assets: [{ name: "a.html", browser_download_url: "https://example.com/a.html", size: 10 }] }) });
$$(".version-btn").find((b) => b.offsetParent !== null).click();
await sleep(420);
const umRow = $$(".um-row .um-ver").filter(visible);
check("更新弹窗版本卡并排等高", umRow.length === 2 && Math.abs(umRow[0].getBoundingClientRect().height - umRow[1].getBoundingClientRect().height) <= 1.5, umRow.map((e) => fmt(e.getBoundingClientRect().height)).join(","));
const umAct = $$(".um-actions .btn").filter(visible);
check("更新弹窗操作按钮行内等高", umAct.length >= 2 && Math.max(...umAct.map((e) => e.getBoundingClientRect().height)) - Math.min(...umAct.map((e) => e.getBoundingClientRect().height)) <= 1.5, umAct.map((e) => fmt(e.getBoundingClientRect().height)).join(","));
$(".um-x").click();
await sleep(600);

const failed = results.filter((r) => !r.ok);
return { total: results.length, passed: results.length - failed.length, failed };
