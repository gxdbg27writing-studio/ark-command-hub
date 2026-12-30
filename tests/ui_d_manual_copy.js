/* UI 验收 D · 剪贴板不可用时的「手动复制面板」兜底（真实环境：离线/未聚焦） */
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => Array.from(root.querySelectorAll(s));
const txt = (s, root = document) => ($(s, root)?.innerText ?? "").trim();
const results = [];
function check(name, cond, detail) {
  results.push({ name, ok: !!cond, detail: cond ? "" : String(detail ?? "") });
}

// 不 stub 剪贴板：本环境恰好是“未聚焦 + 拒绝写入”，能真实触发兜底路径
await sleep(700);
$$(".nav-item").find((a) => a.innerText.includes("指令库")).click();
await sleep(340);
const card = $(".cmd-card");
const expected = card.querySelector(".code").innerText.trim();
const beforeCopied = txt(".top-copied b");
card.querySelector(".copy-btn").click();
await sleep(260);
check("自动复制失败时打开手动复制面板", !!$(".mc-mask") && !!$(".mc-card"));
const ta = $(".mc-text");
check("手动面板文本与指令一致", !!ta && ta.value === expected, `${ta?.value} vs ${expected}`);
check("文本已自动全选", !!ta && ta.selectionStart === 0 && ta.selectionEnd === ta.value.length, ta ? `${ta.selectionStart}-${ta.selectionEnd}/${ta.value.length}` : "");
check("手动面板打开时不计入复制次数", txt(".top-copied b") === beforeCopied, txt(".top-copied b"));
check("弹出提示说明兜底原因", $$(".toast .t-txt").some((e) => e.textContent.includes("手动复制")), $$(".toast .t-txt").map((e) => e.textContent).join(" | "));
$(".mc-card .mc-x").click();
await sleep(450);
check("关闭按钮关闭手动面板", !$(".mc-mask"));

card.querySelector(".copy-btn").click();
await sleep(280);
check("再次点击可重新打开手动面板", !!$(".mc-text"));
$(".mc-text")?.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
await sleep(450);
check("Esc 关闭手动面板", !$(".mc-mask"));
check("关闭后指令页仍在", location.hash === "#/commands" && !!$(".cmd-card"));

const failed = results.filter((r) => !r.ok);
return { total: results.length, passed: results.length - failed.length, failed };
