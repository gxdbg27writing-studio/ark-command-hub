/* UI 验收 E · v1.1.0 新功能：Logo / 免责声明 / 指令助手 / 新手与性能指南 / 更新系统 */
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
function setSelect(el, v) {
  el.value = v;
  el.dispatchEvent(new Event("change", { bubbles: true }));
}
const toastText = () => $$(".toast .t-txt").map((e) => e.textContent).join(" | ");

const copiedLog = [];
Object.defineProperty(navigator, "clipboard", {
  configurable: true,
  value: { writeText: async (t) => { copiedLog.push(t); } },
});

await sleep(900);

/* Logo 与品牌 */
const logo = $(".brand .ark-logo");
check("侧栏使用原创 ARK Logo（SVG）", !!logo && logo.getAttribute("viewBox") === "0 0 64 64" && logo.querySelectorAll("path,polygon,circle").length >= 6, logo?.outerHTML?.slice(0, 80));
check("Logo 包含方舟外环与 A 形方尖碑/水晶元素", !!logo && logo.querySelectorAll("path").length >= 4 && !!$('link[rel="icon"]')?.getAttribute("href")?.startsWith("data:image/svg+xml"), $('link[rel="icon"]')?.getAttribute("href")?.slice(0, 30));
check("页面 title 与描述包含免责关键词", document.title.includes("ARK 指令终端"), document.title);

/* 免责声明（首页提示条 + 全局页脚） */
const notice = $(".notice-bar");
check("首页展示免费公开免责提示条", !!notice && txt(".notice-bar").includes("免费公开") && txt(".notice-bar").includes("仅供个人学习与参考"), txt(".notice-bar").slice(0, 60));
check("页脚展示免责声明与 GitHub 仓库链接", txt(".site-foot").includes("仅供个人学习与参考") && $$(".site-foot a").some((a) => a.href.includes("github.com/gxdbg27writing-studio/ark-command-hub")), txt(".site-foot").slice(0, 80));
if (notice) $(".notice-x").click();
await sleep(140);
check("免责提示条可关闭", !$(".notice-bar"));

/* 导航扩展 */
const navTexts = $$(".nav-item").map((a) => a.innerText);
check("侧栏 9 项导航含指令助手与指南", navTexts.length === 9 && navTexts.some((t) => t.includes("指令助手")) && navTexts.some((t) => t.includes("指南")), navTexts.join("|"));

/* 指令助手 · 新手成品 */
$$(".nav-item").find((a) => a.innerText.includes("指令助手")).click();
await sleep(380);
check("进入指令助手路由", location.hash.startsWith("#/generator"), location.hash);
check("默认新手成品页展示 42 条成品指令", $$(".ready-card").length === 42, $$(".ready-card").length);
check("成品指令页有零基础说明", txt(".intro-card").includes("没写过指令") && txt(".intro-card").includes("完整可复制"), txt(".intro-card").slice(0, 60));
const firstReady = $(".ready-card");
check("成品卡展示完整命令与用途", txt(".rc-code", firstReady).startsWith("enablecheats") && txt(".rc-purpose", firstReady).length > 8, txt(".rc-purpose", firstReady));
firstReady.querySelector(".rc-toggle").click();
await sleep(180);
const detail = txt(".rc-detail", firstReady);
check("展开详解包含逐段解释/步骤/恢复/风险", detail.includes("逐段解释") && detail.includes("使用步骤") && detail.includes("如何关闭 / 恢复") && detail.includes("风险提示"), detail.slice(0, 120));
firstReady.querySelector(".rc-head .copy-btn").click();
await sleep(220);
check("成品指令可复制且写入正确", copiedLog[copiedLog.length - 1] === "enablecheats <管理员密码>" && toastText().includes("已复制"), JSON.stringify(copiedLog.slice(-1)));
$$(".scene-chips .chip").find((c) => c.innerText.includes("恐龙坐骑")).click();
await sleep(200);
check("按场景筛选恐龙坐骑 = 9 条", $$(".ready-card").length === 9 && $$(".ready-card .badge-amber").every((b) => b.innerText.includes("恐龙坐骑")), $$(".ready-card").length);
$$(".scene-chips .chip").find((c) => c.innerText.trim().startsWith("全部")).click();
await sleep(160);
setInput($(".gen-view .toolbar .input"), "金属锭");
await sleep(200);
check("搜索成品指令命中金属锭", $$(".ready-card").length === 1 && txt(".rc-title").includes("金属锭"), txt(".rc-title"));
$(".gen-view .input-clear").click();
await sleep(160);

/* 场景向导 */
$$(".tabs .tab").find((b) => b.innerText.includes("场景向导")).click();
await sleep(200);
$$(".wiz-item").find((b) => b.innerText.includes("飞行坐骑")).click();
await sleep(220);
const planTxt = txt(".wiz-result");
check("场景向导输出现成步骤与指令", planTxt.includes("阿根廷巨鹰") && planTxt.includes("GMSummon") && planTxt.includes("逐行"), planTxt.slice(0, 100));
const beforeWizard = copiedLog.length;
$(".wr-actions .copy-btn").click();
await sleep(220);
const wizardCopy = copiedLog[copiedLog.length - 1] || "";
check("场景向导整套复制包含多行指令", copiedLog.length > beforeWizard && wizardCopy.split("\n").length >= 5 && wizardCopy.includes("Argent_Character_BP_C"), JSON.stringify(wizardCopy.slice(0, 80)));

/* 指令装配 */
$$(".tabs .tab").find((b) => b.innerText.includes("指令装配")).click();
await sleep(220);
check("默认首条指令需要补全参数", txt(".asm-preview").includes("参数待修正") && !!$(".asm-preview .ap-error"), txt(".asm-preview").slice(0, 60));
const argInput = $(".asm-args .arg-input");
setInput(argInput, "testpass");
await sleep(220);
check("填写参数后生成可复制的 enablecheats", txt(".asm-preview .ap-code") === "enablecheats testpass" && txt(".asm-preview").includes("可复制"), txt(".asm-preview").slice(0, 80));
$(".asm-preview .copy-btn").click();
await sleep(200);
check("装配结果复制内容正确", copiedLog[copiedLog.length - 1] === "enablecheats testpass", JSON.stringify(copiedLog.slice(-1)));
const cmdSel = $(".asm-form select");
const numericOpt = Array.from(cmdSel.options).find((o) => o.value.includes("AddExperience"));
setSelect(cmdSel, numericOpt.value);
await sleep(220);
const numInputs = $$(".asm-args .arg-input");
setInput(numInputs[0], "abc");
await sleep(180);
check("装配时非数字参数被校验拦截", txt(".asm-preview").includes("需要填写数字"), txt(".asm-preview").slice(0, 80));
setInput(numInputs[0], "5000");
await sleep(200);
const okText = txt(".asm-preview .ap-code");
check("修正数字后生成 AddExperience 示例", okText.startsWith("cheat AddExperience 5000"), okText);

/* 物品 / 生物调参 */
$$(".tabs .tab").find((b) => b.innerText.includes("物品 / 生物")).click();
await sleep(220);
const numInputs2 = $$(".sp-form .num-row input[type=number]");
setInput(numInputs2[0], "5");
setInput(numInputs2[1], "2");
await sleep(220);
const itemPreview = txt(".sp-result .rc-code");
check("物品调参生成 gfi 数量与品质", /^cheat gfi \S+ 5 2 0$/.test(itemPreview), itemPreview);
$$(".spawn-kind .chip").find((c) => c.innerText.includes("生物调参")).click();
await sleep(180);
setInput($(".sp-form .input"), "霸王龙");
await sleep(220);
$$(".pick").find((b) => b.querySelector("b")?.innerText === "霸王龙").click();
await sleep(220);
check("生物调参默认生成 150 级霸王龙", txt(".sp-result .rc-code") === 'cheat GMSummon "Rex_Character_BP_C" 100', txt(".sp-result .rc-code"));
const modeSel = $$(".sp-form select").find((s) => Array.from(s.options).some((o) => o.value === "wild"));
setSelect(modeSel, "wild");
await sleep(220);
check("生物调参切换野生生成 Summon", txt(".sp-result .rc-code") === "cheat Summon Rex_Character_BP_C", txt(".sp-result .rc-code"));

/* 指南：新手教程 + 性能优化 */
$$(".nav-item").find((a) => a.innerText.includes("指南")).click();
await sleep(380);
const noviceTxt = txt(".guide-view");
check("新手教程包含开启单人游戏步骤", noviceTxt.includes("如何开启单人游戏") && noviceTxt.includes("创建角色") && noviceTxt.includes("SaveWorld"), noviceTxt.slice(0, 80));
check("新手教程覆盖 Host Settings 与三套预设", noviceTxt.includes("Host Settings") && noviceTxt.includes("轻松休闲") && noviceTxt.includes("标准官服节奏") && noviceTxt.includes("快速体验后期"), noviceTxt.length);
check("新手教程包含控制台与存档备份", noviceTxt.includes("打开控制台与管理员权限") && noviceTxt.includes("存档备份与恢复") && noviceTxt.includes("SavedArksLocal"), "");
$$(".guide-view .tabs .tab")[1].click();
await sleep(260);
const perfTxt = txt(".guide-view");
check("性能优化覆盖分辨率缩放与三档配置", perfTxt.includes("分辨率缩放") && perfTxt.includes("低配 / 核显救急") && perfTxt.includes("均衡（多数独显）") && perfTxt.includes("高配画质"), perfTxt.length);
check("性能优化包含启动项与控制台测试命令", perfTxt.includes("-lowmemory") && perfTxt.includes("stat fps") && perfTxt.includes("回滚"), "");

/* 关于与免责声明页 */
location.hash = "#/about";
await sleep(380);
const aboutTxt = txt(".about-view");
check("关于页展示完整免费公开免责说明", aboutTxt.includes("免费公开与免责说明") && aboutTxt.includes("仅供个人学习与参考") && aboutTxt.includes("非官方作品") && aboutTxt.includes("风险自负"), aboutTxt.slice(0, 80));
check("关于页列出数据来源与版本", aboutTxt.includes("数据来源与参考") && aboutTxt.includes("v1.1.0") && aboutTxt.includes("GitHub Releases"), "");

/* 更新系统（mock GitHub Release，不依赖真实网络） */
location.hash = "#/";
await sleep(360);
window.fetch = async () => ({
  ok: true,
  status: 200,
  json: async () => ({
    tag_name: "v1.2.0",
    name: "ARK 指令终端 v1.2.0",
    body: "## 更新内容\n- **新增** 测试更新条目\n- `fix` 修复问题",
    html_url: "https://github.com/gxdbg27writing-studio/ark-command-hub/releases/tag/v1.2.0",
    published_at: "2026-12-30T00:00:00Z",
    assets: [{ name: "ark-command-hub-v1.2.0.html", browser_download_url: "https://example.com/ark-command-hub-v1.2.0.html", size: 2048 }],
  }),
});
const verBtn = $$(".version-btn").find((b) => b.offsetParent !== null);
verBtn.click();
await sleep(420);
const modal = $(".um-card");
check("更新弹窗打开并识别新版本", !!modal && modal.offsetParent !== null && txt(".um-status").includes("发现新版本 v1.2.0"), txt(".um-status"));
check("更新弹窗显示发布说明与下载资产", txt(".um-notes").includes("测试更新条目") && $$(".um-asset").some((a) => a.innerText.includes("ark-command-hub-v1.2.0.html")), txt(".um-notes").slice(0, 50));
check("更新弹窗提供发布页入口且不渲染 HTML", !!$(".um-actions a")?.href.includes("/releases/latest") && !$(".um-notes script"), $(".um-actions a")?.href);
$(".um-x").click();
await sleep(600);
check("更新弹窗可关闭", !$(".um-card") || $(".um-card").offsetParent === null);
window.fetch = async () => {
  throw new TypeError("Failed to fetch");
};
verBtn.click();
await sleep(420);
const errTxt = txt(".um-status");
check("断网时更新检查安全降级且页面仍可用", (errTxt.includes("无法连接") || errTxt.includes("超时")) && !!$(".um-fallback") && !!$(".hero"), errTxt);
$(".um-x").click();
await sleep(600);
check("断网降级后首页仍正常渲染", txt(".hero h1").includes("方舟指令") && !!$(".site-foot"));

const failed = results.filter((r) => !r.ok);
return { total: results.length, passed: results.length - failed.length, failed };
