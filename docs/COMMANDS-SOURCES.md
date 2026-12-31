# 指令数据来源与核对说明（v1.1.0）

v1.1.0 的指令在 v1.0 的 170 条基础上，于 2026-12 重新对照公开资料核对并补充，合并去重后共 **181 条**（新增 11 条真实可用指令）。所有新指令均可在游戏控制台以 `cheat` 前缀调用（`enablecheats` 除外）。

## 核对来源

| 来源 | 用途 |
| --- | --- |
| ARK Wiki · Console Commands | 指令全称、参数顺序、`cheat` 前缀规则、管理员指令差异 |
| Dododex · Admin Commands | ASE/ASA 可用性对照、`GMSummon` / `gfi` / 目标玩家参数格式 |
| ARK Unity · Commands | 指令示例与版本差异交叉验证 |
| Host Havoc Wiki · ARK Admin Commands | `enablecheats`、`SetGodMode`、`GiveEngramsTekOnly` 等管理员命令 |
| ARK Wiki · Server configuration | Host Settings 别名（如 `DifficultyOffset`、`OverrideOfficialDifficulty`、`TamingSpeedMultiplier`） |
| Hone · ARK Survival Settings 与 Steam 性能分析文章 | 画质/性能项的实际影响与启动参数（`-lowmemory`、`-nomansky`、`-sm4`、`-d3d10` 等） |

## v1.1.0 去重后新增的 11 条

| 中文名 | 指令代码（展示时自动补 `cheat` 前缀） | 说明 |
| --- | --- | --- |
| 固定大小角色 | `ChangeSize <倍数>` | 调整自己角色模型大小，同时影响视野与贴图 |
| 按类型销毁 Actor | `DestroyActors <类型名>` | 清理某类实体，慎用，可能误删建筑/坐骑 |
| 直接发放 Boss 奖励 | `DefeatBoss <Boss代码>` | 不需要击败即可领取对应 Boss 战利品 |
| 解锁全部 Alpha Boss 奖励 | `DefeatAllBosses` | 一次性解锁所有 Alpha 首领战利品 |
| 重置新手教程提示 | `ClearTutorials` | 重置新手引导，方便重新体验教程 |
| 管理员重命名玩家 | `RenamePlayer <玩家名> <新名字>` | 仅管理员可用，改名后需重新确认角色 |
| 给目标玩家刷物品 | `GiveItemToPlayer <玩家ID> <物品代码> <数量> <品质> <蓝图>` | 向指定 PlayerID 玩家发放物品 |
| 增加六边形货币 | `AddHexagons <数量>` | 增加获得六边形货币数量（地图/模式有限制） |
| 清空指定玩家背包 | `ClearPlayerInventory <玩家ID> <是否护甲> <是否快捷栏>` | 定向清背包，避免全服误删 |
| 给目标玩家加经验 | `GiveExpToTarget <数量> <是否驯服龙>` | 向准星/目标玩家发放经验 |
| 范围冻结所有生物 | `FreezeAll` | 冻结全图生物 AI，建筑与逻辑不受影响 |

> 说明：`ShowAdminManager` 等被部分第三方页面误传的命令经核对不存在（真实名称为 `ShowMyAdminManager`），未予收录。`HatchEgg`、`GetEgg`、`GiveDinoSet`、`ClearCryoSickness`、`SetGodMode`、`GiveArmorSet`、`GiveWeaponSet`、`GiveColors`、`AddChibiExp`、`GiveItemSet`、`GiveEngramsTekOnly`、`ShowTutorial`、`DestroyAll` 等已在 v1.0 数据中存在，未重复添加。

## 成品指令（零基础）与指南

- **新手成品指令**（`src/data/ready-commands.ts`，42 条，6 个场景）：每条指令都是完整的单行或多行命令，可整段复制直接粘贴；除 `r01 enablecheats <管理员密码>` 需替换管理员密码外，不含任何占位符。每条附用途、逐段解释、操作步骤、关闭/恢复方式、版本与风险提示。
- **场景向导**：6 套现成方案（轻松开局、飞行坐骑、强力地面龙、建家搬家、补资源、恢复正常），把多条成品指令按顺序拼成可直接执行的一整套。
- **指令装配**：按普通指令的 `<参数>` 自动生成输入项与校验规则（布尔、数字、必填、危险字符拦截），自动补全 `cheat` 前缀（不重复、不误加给 `enablecheats`）。
- **物品/生物调参**：按物品生成指定数量与品质的 `gfi`；按生物生成已驯服/野生/鞍具指令；精英生物提示改用 `Summon`。
- **新手与性能指南**：如何开启单人游戏、Host Settings 逐项说明、三档预设参数、存档备份与恢复；分辨率缩放、画质项影响、三档画质建议、启动项与非作弊性能测试命令。

## 使用提醒

- 控制台默认 `Tab` 打开；单机可在主机设置中开启管理员/作弊后直接输入 `cheat` 指令。
- 部分指令在 ASA（生存飞升）中已变更或移除，卡片标签与指南中已注明 ASE/ASA 差异。
- 使用清场、销毁、改大小、改时间等指令前请备份存档。
