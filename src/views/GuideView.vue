<script setup lang="ts">
import { ref } from "vue";
import AppIcon from "@/components/AppIcon.vue";
import CopyButton from "@/components/CopyButton.vue";
import { sfx } from "@/utils/sound";

const tab = ref<"novice" | "performance">("novice");

function setTab(t: "novice" | "performance"): void {
  tab.value = t;
  sfx.click();
}

const hostSettings: { name: string; meaning: string; advice: string }[] = [
  { name: "难度 / Difficulty", meaning: "影响野生生物等级上限。", advice: "想遇到 150 级野生龙：难度拉到 1.0 并勾选「最高难度 / Maximum Difficulty」（对应 OverrideOfficialDifficulty=5）。" },
  { name: "经验倍率 / XP Multiplier", meaning: "角色与恐龙获得经验的速度。", advice: "1 是官方节奏；新手想快一点可设 2–3，不要与刷经验指令混为一谈。" },
  { name: "驯养速度 / Taming Speed", meaning: "打晕后驯养进度条增长速度。", advice: "官方为 1；单人推荐 3–5，时间紧可设 10。" },
  { name: "采集数量 / Harvest Amount", meaning: "每次挥工具获得的资源数量。", advice: "1 为默认；2–3 明显减负，5 以上接近无限资源。" },
  { name: "采集生命 / Harvest Health", meaning: "树木、矿石等资源点的总耐久。", advice: "提高后同一棵树能采更久；保持 1 即可。" },
  { name: "资源刷新 / Resource Respawn", meaning: "资源点被采空后重新长出的速度。", advice: "1 为默认；1.5–2 适合常驻建家玩家。" },
  { name: "生物数量 / Dino Count", meaning: "全图野生生物刷新数量倍率。", advice: "配置吃紧可降到 0.5–0.7 提帧；想多见龙可 1.0–1.5。" },
  { name: "昼夜循环 / Day Cycle Speed", meaning: "一天流逝快慢。", advice: "0.5 表示一天变两倍长，夜晚更久；新手建议 1 或 0.7。" },
  { name: "玩家伤害 / Player Damage", meaning: "玩家造成伤害倍率。", advice: "1 默认；单人想轻松些可 1.5。" },
  { name: "玩家抗性 / Player Resistance", meaning: "玩家承受伤害倍率（越低越耐打）。", advice: "1 默认；怕被秒可设 0.5–0.8，不要和无敌混用。" },
  { name: "恐龙伤害 / 恐龙抗性", meaning: "野生恐龙伤害与承伤倍率。", advice: "想平衡驯服难度：伤害 0.7–0.8、抗性 1.2–1.5。" },
  { name: "玩家/恐龙消耗（Stamina / Food / Water / Torpidity）", meaning: "耐力、食物、水分、眩晕消耗速度。", advice: "想休闲可把消耗调低到 0.5；眩晕调高会更容易驯服大型龙。" },
  { name: "结构伤害 / 建筑伤害", meaning: "建筑被破坏的难易程度（单机常关闭）。", advice: "单人想安心建家可把建筑伤害调低或关闭。" },
];

const presets = [
  {
    name: "轻松休闲",
    tint: "#5df2a6",
    tag: "推荐第一次玩",
    rows: [
      ["难度 / 最高难度", "1.0 / 开启"],
      ["经验倍率", "×3"],
      ["驯养速度", "×5"],
      ["采集数量", "×3"],
      ["资源刷新", "×1.5"],
      ["生物数量", "×1"],
      ["昼夜循环", "0.7（一天更长）"],
      ["玩家伤害 / 抗性", "×1.5 / ×0.7"],
      ["恐龙伤害 / 抗性", "×0.7 / ×1.3"],
      ["食物 / 水分 / 耐力消耗", "×0.5"],
    ],
  },
  {
    name: "标准官服节奏",
    tint: "#3fe0ff",
    tag: "原汁原味",
    rows: [
      ["难度 / 最高难度", "1.0 / 开启"],
      ["经验倍率", "×1"],
      ["驯养速度", "×1"],
      ["采集数量", "×1"],
      ["资源刷新", "×1"],
      ["生物数量", "×1"],
      ["昼夜循环", "×1"],
      ["玩家伤害 / 抗性", "×1 / ×1"],
      ["恐龙伤害 / 抗性", "×1 / ×1"],
      ["消耗速度", "×1"],
    ],
  },
  {
    name: "快速体验后期",
    tint: "#ffb648",
    tag: "时间少、想快进",
    rows: [
      ["难度 / 最高难度", "1.0 / 开启"],
      ["经验倍率", "×5"],
      ["驯养速度", "×10"],
      ["采集数量", "×5"],
      ["资源刷新", "×2"],
      ["生物数量", "×1"],
      ["昼夜循环", "×0.6"],
      ["玩家伤害 / 抗性", "×2 / ×0.6"],
      ["恐龙伤害 / 抗性", "×0.6 / ×1.5"],
      ["消耗速度", "×0.5"],
    ],
  },
];

const perfSettings: { item: string; effect: string; impact: string; advice: string }[] = [
  { item: "分辨率 / Resolution", effect: "决定输出像素总量。", impact: "极高", advice: "先设为显示器原生分辨率；卡顿时优先降「分辨率缩放」而不是把桌面分辨率改乱。" },
  { item: "分辨率缩放 / Resolution Scale", effect: "内部渲染分辨率百分比（画面会变软）。", impact: "最高", advice: "100 为原生清晰度；帧数不够按 90 → 80 → 70 → 60 逐档下调，找到能接受的清晰度。" },
  { item: "全屏 / Fullscreen", effect: "独占全屏通常输入延迟最低、性能略好。", impact: "中", advice: "优先独占全屏；多屏切换频繁再用无边框窗口。" },
  { item: "画质预设 / Graphics Quality", effect: "一键切换低/中/高/史诗。", impact: "高", advice: "先用预设确定基线，再切到「自定义 / Custom」微调单项。" },
  { item: "阴影（常规阴影 + 地形阴影）", effect: "树、岩石、生物与地形投影。", impact: "高", advice: "帧率杀手，优先调到低；对玩法影响小。" },
  { item: "后期处理 / Post Processing", effect: "泛光、景深、色调等屏幕效果。", impact: "中高", advice: "调到低，画质仍可接受且画面更干净。" },
  { item: "地面杂物密度 / 距离", effect: "非交互草丛、小石块的数量与渲染距离。", impact: "中高", advice: "调到低不仅提帧，也更容易看清地上的石头和可拾取物。" },
  { item: "视野距离 / View Distance", effect: "远处物体渲染距离。", impact: "中", advice: "低到中即可；高视野在多人基地附近掉帧明显。" },
  { item: "抗锯齿 / Anti-Aliasing", effect: "边缘平滑。", impact: "低", advice: "低或中，性价比最高；过高收益很小。" },
  { item: "纹理 / Textures", effect: "材质贴图精度，主要吃显存。", impact: "中（看显存）", advice: "显存 ≥6GB 可高或史诗；4GB 及以下用中，爆显存会突然卡顿。" },
  { item: "天空质量 / Sky Quality", effect: "云层与天空细节。", impact: "低", advice: "低，少云对游玩几乎无影响。" },
  { item: "网格细节 / Mesh LOD", effect: "远处模型简化程度。", impact: "中", advice: "低或中；极高在龙群附近更吃性能。" },
  { item: "世界分块缓冲 / World Tile Buffers", effect: "地图分块缓存，吃内存。", impact: "内存紧张时明显", advice: "8GB 内存设低；16GB 以上中即可。" },
  { item: "动态曲面细分 / 环境光遮蔽 / 高质量材质 / 次表面散射 / 高级 VFX", effect: "额外渲染特效，多数需要重启生效。", impact: "中", advice: "追求帧率全部关闭；想要画面再逐个开，每开一个都用帧率工具确认收益。" },
  { item: "运动模糊 / 胶片颗粒", effect: "纯视觉效果。", impact: "低", advice: "建议关闭，画面更清晰、转身不糊。" },
];

const presetsPerf = [
  {
    name: "低配 / 核显救急",
    tint: "#ff5d6c",
    goal: "目标：1080p 以下稳定 30–60 FPS",
    tips: [
      "窗口化或 1600×900 / 1366×768",
      "分辨率缩放 55–65%",
      "画质预设：低，再手动把阴影、后期、杂物、天空全部调到最低",
      "视野距离低，抗锯齿低，纹理低（显存 2–4GB）",
      "关闭动态曲面细分、环境光遮蔽、高级 VFX、高质量材质",
      "启动项：内存 <8GB 可加 -lowmemory；仍不够再试 -nomansky；最后才考虑 -d3d10 / -sm4",
    ],
  },
  {
    name: "均衡（多数独显）",
    tint: "#3fe0ff",
    goal: "目标：1080p 50–60 FPS 且画面不糊",
    tips: [
      "原生 1920×1080，独占全屏",
      "分辨率缩放 85–100%（先 85 试试）",
      "阴影低、后期低、天空低、地面杂物低",
      "视野距离中，抗锯齿中，纹理中或高（看显存）",
      "关闭运动模糊、胶片颗粒、环境光遮蔽与高级 VFX",
      "帧率上限设为显示器刷新率或 60，降低发热与风扇噪音",
    ],
  },
  {
    name: "高配画质",
    tint: "#5df2a6",
    goal: "目标：2K / 高刷下保持流畅",
    tips: [
      "原生 2560×1440，分辨率缩放 100%",
      "阴影高，后期高，视野距离高，纹理史诗，天空中",
      "地面杂物密度中、距离中，抗锯齿高",
      "按需开启环境光遮蔽 / 高质量材质（逐个测试帧率）",
      "CPU 占用高时关闭后台录屏、浏览器硬件加速与覆盖层",
    ],
  },
];

const consolePerf = [
  { cmd: "stat fps", note: "在屏幕角落显示帧率，用于对比每次调整前后变化（输入后若无显示可多按一次 Enter 或先按 Tab）。" },
  { cmd: "stat unit", note: "显示 Game / Draw / GPU 各阶段耗时，用来判断是显卡还是 CPU 瓶颈。" },
  { cmd: "r.ScreenPercentage 85", note: "临时调整渲染分辨率百分比（值越小越省显卡）；不同版本/画质模式可能被画质设置覆盖，重启后恢复。" },
  { cmd: "sg.ShadowQuality 0", note: "临时关闭阴影总档位（0 最低）；只用于即时测试，长期请在设置界面改。" },
  { cmd: "sg.PostProcessQuality 0", note: "临时关闭后期处理，方便判断后期处理占了多少性能。" },
  { cmd: "t.MaxFPS 60", note: "限制最高帧率为 60，减少显卡满载发热；想恢复不限帧可改为 120 或 0（视版本而定）。" },
];

const launchOpts = [
  { opt: "-lowmemory", when: "内存不足 8GB 的小内存机器；会关闭部分高级画质选项，正常电脑不建议加。" },
  { opt: "-nomansky", when: "只关闭云层/星空等天空特效，画面变朴素但能回收少量帧率。" },
  { opt: "-sm4 / -d3d10", when: "老显卡兼容应急，强制 DirectX 10 着色路径，画面与光照明显变差；新版本可能不适用，正常显卡不要使用。" },
  { opt: "-high", when: "提高进程 CPU 优先级；只有后台程序很多、经常卡顿时才尝试。" },
];
</script>

<template>
  <div class="guide-view">
    <div class="sec-head">
      <h2>指南</h2>
      <span class="sub">从开启单人游戏到帧率调优，一步一步照着做</span>
    </div>

    <div class="tabs hud" role="tablist" aria-label="指南分类">
      <button type="button" class="tab" :class="{ active: tab === 'novice' }" role="tab" :aria-selected="tab === 'novice'" @click="setTab('novice')">
        <AppIcon name="book" :size="15" /> 新手教程 · 开启单人与主机设置
      </button>
      <button type="button" class="tab" :class="{ active: tab === 'performance' }" role="tab" :aria-selected="tab === 'performance'" @click="setTab('performance')">
        <AppIcon name="spark" :size="15" /> 性能优化 · 分辨率与画质
      </button>
    </div>

    <!-- ================= 新手教程 ================= -->
    <template v-if="tab === 'novice'">
      <section class="guide-card hud">
        <div class="gc-title"><span class="gc-num">01</span> 如何开启单人游戏</div>
        <ol class="guide-steps">
          <li><b>启动游戏到主菜单：</b>选择「单人游戏 / Single Player」。</li>
          <li><b>创建新存档或加载已有存档：</b>新玩家点「创建单人游戏」，在左侧选择地图（新手推荐 <code>The Island</code> 或 <code>Ragnarok</code>）。</li>
          <li><b>先看一遍主机设置：</b>在创建/加载界面的设置入口里调整难度、倍率等（详见下方第 2 节），确认后点「开始 / 创建」。</li>
          <li><b>创建角色：</b>输入角色名，调整体型与肤色，进入世界后属性点可以随升级分配。</li>
          <li><b>进入世界后先存档：</b>按 <kbd>Tab</kbd> 或 <kbd>~</kbd> 打开控制台，输入 <code>cheat SaveWorld</code> 回车，确保手动存了一份安全档。</li>
        </ol>
        <div class="inline-cmds">
          <div class="ic-row"><span>单机先存个档</span><code>cheat SaveWorld</code><CopyButton text="cheat SaveWorld" label="手动存档" small compact /></div>
        </div>
      </section>

      <section class="guide-card hud">
        <div class="gc-title"><span class="gc-num">02</span> Host Settings（主机设置）逐项说明</div>
        <p class="gc-intro">单人游戏的倍率在创建存档时设置；已经开局后，退出到主菜单，在「开始单人游戏」中选中存档并打开主机设置即可修改（不同版本入口文字略有差异）。下表是最常用的项目：</p>
        <div class="table-wrap">
          <table class="g-table">
            <thead><tr><th>设置项</th><th>作用</th><th>怎么调（单人建议）</th></tr></thead>
            <tbody>
              <tr v-for="h in hostSettings" :key="h.name"><td><b>{{ h.name }}</b></td><td>{{ h.meaning }}</td><td>{{ h.advice }}</td></tr>
            </tbody>
          </table>
        </div>
        <p class="gc-note"><AppIcon name="info" :size="14" /> 官方默认是「除了难度最高，其他都 ×1」的慢节奏；单人第一次玩建议直接用下面第一套预设。</p>
      </section>

      <section class="guide-card hud">
        <div class="gc-title"><span class="gc-num">03</span> 三套主机设置预设（照着填即可）</div>
        <div class="preset-grid">
          <div v-for="p in presets" :key="p.name" class="preset hud" :style="{ '--tint': p.tint }">
            <header><b>{{ p.name }}</b><span class="badge" :style="{ '--tint': p.tint }">{{ p.tag }}</span></header>
            <dl>
              <template v-for="row in p.rows" :key="row[0]">
                <dt>{{ row[0] }}</dt><dd>{{ row[1] }}</dd>
              </template>
            </dl>
          </div>
        </div>
      </section>

      <section class="guide-card hud">
        <div class="gc-title"><span class="gc-num">04</span> 打开控制台与管理员权限</div>
        <ul class="gc-list">
          <li><b>PC 打开控制台：</b>游戏内按 <kbd>Tab</kbd>（部分版本是 <kbd>~</kbd>）；连按两次 Tab 可以展开大输入框。主机平台按键不同，不在本工具范围。</li>
          <li><b>单人游戏：</b>直接输入 <code>cheat 指令</code> 即可，通常不需要 enablecheats。</li>
          <li><b>联机 / 专用服务器：</b>先输入 <code>enablecheats 管理员密码</code>（密码是服务器启动参数里的 ServerAdminPassword），成功后才能使用后续 cheat 指令。</li>
          <li><b>不知道用什么指令？</b>去「指令助手 → 新手成品」按场景找现成条目，复制后粘贴进控制台按回车。</li>
          <li><b>指令带尖括号？</b><code>&lt;数量&gt;</code> 这类是占位符，必须替换成具体数字/名字；替换好后把整条指令粘贴进控制台。</li>
        </ul>
        <div class="inline-cmds">
          <div class="ic-row"><span>联机获取管理员</span><code>enablecheats &lt;管理员密码&gt;</code></div>
          <div class="ic-row"><span>查询在线玩家</span><code>cheat ListPlayers</code><CopyButton text="cheat ListPlayers" label="查询在线玩家" small compact /></div>
        </div>
      </section>

      <section class="guide-card hud">
        <div class="gc-title"><span class="gc-num">05</span> 存档备份与恢复（强烈建议）</div>
        <ul class="gc-list">
          <li><b>单机存档位置（Steam 版 ASE 常见路径）：</b><code>Steam\steamapps\common\ARK\ShooterGame\Saved\SavedArksLocal</code>，里面是你的地图存档文件夹；ASA 路径通常在 <code>ShooterGame\Saved\SaveGames</code> 下，按实际安装位置查找。</li>
          <li><b>怎么备份：</b>先退出到主菜单并等 10 秒确保写完盘，再把整个存档文件夹复制到其他盘或压缩包；改倍率或大规模用指令前都备份一次。</li>
          <li><b>怎么恢复：</b>退出游戏，把备份文件夹复制回原目录覆盖，再启动游戏加载。</li>
          <li><b>临时手动存档：</b>控制台输入 <code>cheat SaveWorld</code>，等待几秒再退出或继续。</li>
        </ul>
      </section>

      <section class="guide-card hud">
        <div class="gc-title"><span class="gc-num">06</span> 新手常见问题</div>
        <ul class="gc-list">
          <li><b>输入指令没反应？</b>检查是否按了回车、英文拼写是否正确、单机是否多打了 enablecheats、联机是否漏了管理员登录。</li>
          <li><b>恐龙召唤出来不在面前？</b>先站在平坦空旷处，背靠空旷方向再召唤；卡地形可读档或重新召唤。</li>
          <li><b>开了作弊后怎么恢复普通？</b>到「指令助手 → 新手成品 → 状态恢复」，使用「一键恢复正常状态」。</li>
          <li><b>用了指令会影响成就吗？</b>部分平台开启作弊后本次会话可能无法获得成就，介意的话先备份存档再用。</li>
        </ul>
        <div class="guide-cta">
          <RouterLink to="/generator?tab=ready" class="btn btn-primary btn-sm"><AppIcon name="spark" :size="14" /> 去新手成品指令</RouterLink>
          <RouterLink to="/generator?tab=wizard" class="btn btn-ghost btn-sm"><AppIcon name="terminal" :size="14" /> 打开场景向导</RouterLink>
        </div>
      </section>
    </template>

    <!-- ================= 性能优化 ================= -->
    <template v-else>
      <section class="guide-card hud">
        <div class="gc-title"><span class="gc-num">01</span> 先确定基准，再逐项调整</div>
        <ol class="guide-steps">
          <li><b>先测一次当前帧率：</b>进入出生点或常用基地场景，打开控制台输入 <code>stat fps</code>，记住静止和跑动时的数字。</li>
          <li><b>只改一项、测一次：</b>每次只降一个画质项，观察帧率与画面，找到性价比最高的设置，再继续下一项。</li>
          <li><b>优先级从高到低：</b>分辨率缩放 → 阴影（常规 + 地形）→ 后期处理 → 地面杂物 → 视野距离 → 纹理 / 抗锯齿 / 天空 → 其他特效开关。</li>
          <li><b>目标不是越高越好：</b>把帧率稳定在 50–60 FPS（或显示器刷新率）比偶尔冲高更舒服；开启帧率上限还能降低发热。</li>
        </ol>
        <div class="inline-cmds">
          <div class="ic-row"><span>显示帧率</span><code>stat fps</code><CopyButton text="stat fps" label="stat fps" small compact /></div>
        </div>
      </section>

      <section class="guide-card hud">
        <div class="gc-title"><span class="gc-num">02</span> 分辨率与画质项逐项怎么调</div>
        <p class="gc-intro">说明：ASE（生存进化）与 ASA（飞升）的设置界面并不完全相同——ASA 使用新版光照/反射、DLSS/FSR 与插帧等选项，ASE 更多是分辨率缩放与传统阴影/后期开关。下表以 ASE 常见项为主，ASA 对应项按相同思路（先降分辨率质量、阴影、反射、全局光照、特效、植被）调整。</p>
        <div class="table-wrap">
          <table class="g-table">
            <thead><tr><th>设置项</th><th>作用</th><th>性能影响</th><th>调整建议</th></tr></thead>
            <tbody>
              <tr v-for="s in perfSettings" :key="s.item"><td><b>{{ s.item }}</b></td><td>{{ s.effect }}</td><td><span class="impact">{{ s.impact }}</span></td><td>{{ s.advice }}</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section class="guide-card hud">
        <div class="gc-title"><span class="gc-num">03</span> 三档画质配置（直接照着改）</div>
        <div class="perf-presets">
          <div v-for="p in presetsPerf" :key="p.name" class="perf-preset hud" :style="{ '--tint': p.tint }">
            <header><b>{{ p.name }}</b><small>{{ p.goal }}</small></header>
            <ul>
              <li v-for="t in p.tips" :key="t">{{ t }}</li>
            </ul>
          </div>
        </div>
      </section>

      <section class="guide-card hud">
        <div class="gc-title"><span class="gc-num">04</span> 启动项（Steam / Epic 启动参数）</div>
        <p class="gc-intro">Steam：库中右键 ARK → 属性 → 通用 → 启动选项；Epic：设置 → 高级命令行参数。启动项是「应急/补充」手段，优先把游戏内设置调好，不要一次堆叠很多参数。</p>
        <div class="launch-list">
          <div v-for="l in launchOpts" :key="l.opt" class="launch-row">
            <code>{{ l.opt }}</code>
            <span>{{ l.when }}</span>
            <CopyButton :text="l.opt" :label="`启动项 ${l.opt}`" small compact />
          </div>
        </div>
        <p class="gc-note"><AppIcon name="info" :size="14" /> 以上启动项主要针对 ASE；ASA 不适用 -d3d10 / -sm4 这类旧渲染参数，请在游戏内使用新版画质与超分辨率选项。</p>
      </section>

      <section class="guide-card hud">
        <div class="gc-title"><span class="gc-num">05</span> 控制台性能测试命令（非作弊）</div>
        <p class="gc-intro">这些命令只在控制台输入、用于观察和临时测试，不需要管理员权限；不同版本可能略有差异，重启游戏后通常恢复默认。</p>
        <div class="perf-cmds">
          <div v-for="c in consolePerf" :key="c.cmd" class="perf-cmd">
            <code>{{ c.cmd }}</code>
            <span>{{ c.note }}</span>
            <CopyButton :text="c.cmd" :label="c.cmd" small compact />
          </div>
        </div>
      </section>

      <section class="guide-card hud">
        <div class="gc-title"><span class="gc-num">06</span> 系统层优化与回滚</div>
        <ul class="gc-list">
          <li><b>显卡驱动：</b>更新到官方稳定版驱动；笔记本玩家在显卡控制面板里把 ARK 指定为高性能独立显卡运行。</li>
          <li><b>减少后台占用：</b>关闭浏览器硬件加速、录屏软件、直播推流、覆盖层（Steam/Discord/GeForce Experience 覆盖层）与不必要的开机启动项。</li>
          <li><b>电源与散热：</b>Windows 电源模式设为「高性能」或「最佳性能」，笔记本插电玩并垫高散热；温度过高会降频导致掉帧。</li>
          <li><b>安装位置：</b>把游戏装到 SSD；内存建议 16GB，8GB 机器务必降低分块缓冲与关闭后台程序。</li>
          <li><b>限制帧率：</b>帧率上限设为 60 或显示器刷新率，既能减少发热，也能让帧时间更稳定；垂直同步按是否撕裂再决定是否开启。</li>
          <li><b>如何回滚：</b>画质恢复「低」或「默认」预设，删除启动选项里的参数；如出现花屏或无法启动，先移除启动项并验证游戏文件完整性；存档备份永远保留一份。</li>
        </ul>
        <div class="guide-cta">
          <RouterLink to="/items" class="btn btn-ghost btn-sm"><AppIcon name="box" :size="14" /> 物品库</RouterLink>
          <RouterLink to="/about" class="btn btn-ghost btn-sm"><AppIcon name="shield" :size="14" /> 免责声明与数据来源</RouterLink>
        </div>
      </section>
    </template>
  </div>
</template>

<style scoped>
.guide-view { display: flex; flex-direction: column; gap: 14px; }
.guide-view .sec-head { margin-bottom: 0; }
.tabs { display: flex; flex-wrap: wrap; gap: 6px; padding: 6px; }
.tab { flex: 1 1 220px; display: inline-flex; align-items: center; justify-content: center; gap: 8px; padding: 11px 14px; border-radius: 10px; border: 1px solid transparent; background: transparent; color: var(--muted); font: inherit; font-size: 14px; cursor: pointer; transition: color .16s, background .16s; }
.tab:hover { color: var(--text); background: rgba(63, 224, 255, 0.07); }
.tab.active { color: #02141a; font-weight: 700; background: linear-gradient(135deg, #35e0ff, #2ee6c5); }

.guide-card { padding: 18px 20px; display: flex; flex-direction: column; gap: 12px; }
.gc-title { display: flex; align-items: center; gap: 10px; font-size: 16px; font-weight: 700; letter-spacing: .4px; }
.gc-num { font-family: var(--mono); font-size: 12px; color: #02141a; background: linear-gradient(135deg, #35e0ff, #2ee6c5); padding: 2px 7px; border-radius: 6px; font-weight: 800; }
.gc-intro { margin: 0; color: var(--muted); font-size: 13.5px; line-height: 1.7; }
.gc-note { margin: 0; display: flex; align-items: flex-start; gap: 6px; color: var(--dim); font-size: 12.5px; line-height: 1.6; }
.gc-note .icon { margin-top: 2px; flex: none; }
.guide-steps { margin: 0; padding-left: 20px; display: flex; flex-direction: column; gap: 7px; color: var(--muted); font-size: 13.5px; line-height: 1.7; }
.guide-steps b { color: var(--text); }
.gc-list { margin: 0; padding-left: 18px; display: flex; flex-direction: column; gap: 7px; color: var(--muted); font-size: 13.5px; line-height: 1.7; }
.gc-list b { color: var(--text); }
.guide-card code, .guide-card kbd { font-family: var(--mono); font-size: 12px; color: #ffd98a; background: rgba(255, 217, 138, 0.08); border: 1px solid rgba(255, 217, 138, 0.22); padding: 1px 6px; border-radius: 5px; word-break: break-word; }
.guide-card kbd { color: var(--cyan); background: rgba(63, 224, 255, 0.08); border-color: rgba(63, 224, 255, 0.26); }

.inline-cmds { display: flex; flex-direction: column; gap: 7px; padding: 10px 12px; border-radius: 10px; border: 1px dashed var(--line); background: rgba(6, 18, 26, 0.5); }
.ic-row { display: flex; align-items: center; gap: 9px; flex-wrap: wrap; font-size: 12.5px; color: var(--dim); }
.ic-row span { flex: none; min-width: 112px; }
.ic-row code { flex: 1; min-width: 0; }

.table-wrap { overflow-x: auto; border: 1px solid var(--line); border-radius: 11px; }
.g-table { width: 100%; border-collapse: collapse; font-size: 13px; min-width: 640px; }
.g-table th { text-align: left; font-size: 11.5px; letter-spacing: 1px; color: var(--cyan); font-family: var(--mono); font-weight: 600; padding: 10px 12px; background: rgba(63, 224, 255, 0.06); border-bottom: 1px solid var(--line); white-space: nowrap; }
.g-table td { padding: 10px 12px; border-bottom: 1px solid var(--line); color: var(--muted); line-height: 1.65; vertical-align: top; }
.g-table tr:last-child td { border-bottom: none; }
.g-table td b { color: var(--text); font-weight: 600; }
.g-table tbody tr:hover { background: rgba(63, 224, 255, 0.035); }
.impact { display: inline-block; font-size: 11.5px; color: var(--amber); border: 1px solid rgba(255, 182, 72, 0.3); background: rgba(255, 182, 72, 0.08); border-radius: 6px; padding: 1px 7px; white-space: nowrap; }

.preset-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; align-items: stretch; }
.preset { padding: 14px 15px; display: flex; flex-direction: column; gap: 10px; min-width: 0; }
.preset header { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; }
.preset header b { font-size: 14.5px; color: var(--tint); }
.preset dl { margin: 0; display: grid; grid-template-columns: 1fr auto; gap: 5px 10px; font-size: 12.5px; }
.preset dt { color: var(--muted); }
.preset dd { margin: 0; color: var(--text); font-family: var(--mono); font-size: 12px; text-align: right; }

.perf-presets { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; align-items: stretch; }
.perf-preset { padding: 14px 15px; display: flex; flex-direction: column; gap: 9px; min-width: 0; }
.perf-preset header { display: flex; flex-direction: column; gap: 3px; }
.perf-preset header b { color: var(--tint); font-size: 14.5px; }
.perf-preset header small { color: var(--dim); font-size: 12px; }
.perf-preset ul { margin: 0; padding-left: 17px; display: flex; flex-direction: column; gap: 6px; color: var(--muted); font-size: 12.8px; line-height: 1.65; }

.launch-list, .perf-cmds { display: flex; flex-direction: column; gap: 8px; }
.launch-row { display: grid; grid-template-columns: minmax(130px, 180px) 1fr auto; align-items: center; gap: 10px; padding: 9px 11px; border-radius: 10px; border: 1px solid var(--line); background: rgba(6, 18, 26, 0.5); font-size: 12.8px; color: var(--muted); line-height: 1.6; }
.launch-row code { background: rgba(255, 182, 72, 0.08) !important; border-color: rgba(255, 182, 72, 0.24) !important; color: var(--amber) !important; }

.perf-cmd { display: grid; grid-template-columns: minmax(170px, 230px) 1fr auto; align-items: center; gap: 10px; padding: 9px 11px; border-radius: 10px; border: 1px solid var(--line); background: rgba(6, 18, 26, 0.5); font-size: 12.8px; color: var(--muted); line-height: 1.6; }
.perf-cmd code { color: #a9ecff !important; background: rgba(63, 224, 255, 0.06) !important; border-color: rgba(63, 224, 255, 0.18) !important; }

.guide-cta { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 2px; }

@media (max-width: 1060px) {
  .preset-grid, .perf-presets { grid-template-columns: 1fr; }
}
@media (max-width: 700px) {
  .guide-card { padding: 15px 14px; }
  .launch-row, .perf-cmd { grid-template-columns: 1fr; gap: 6px; }
  .ic-row span { min-width: 0; }
}
</style>
