import type { CmdCat, CommandEntry } from "@/types";

/**
 * v1.1.0 联网核对后补充的控制台指令。
 * 来源：ARK Wiki Console Commands、Dododex Admin Commands、ARK Unity（2026-12 核对）。
 * 与旧数据重复的条目会在 data/index.ts 中按英文指令名去重。
 * 元组格式与 ark-data.json 一致：[分类, 中文名, 指令代码, 中文说明, 平台标注]
 */
const supplementalRaw: [CmdCat, string, string, string, string][] = [
  ["player", "明确设置无敌开关", "SetGodMode <true|false>", "显式开启或关闭无敌模式，不用靠 toggle 猜当前状态；true 开、false 关。注意无敌仍可能溺水。", "PC"],
  ["player", "让目标获得无限状态", "GiveInfiniteStatsToTarget", "让准星指向的玩家或恐龙持续保持生命、耐力、食物、水分等状态全满。", "PC"],
  ["player", "指定角色睡眠/醒来", "ExecSetSleeping <true|false>", "true 让角色进入睡眠，false 唤醒；用于测试床铺或跳过等待。", "PC"],
  ["player", "增加六边形货币", "AddHexagons <Amount>", "增加指定数量的六边形（Hexagons），主要适用于 Genesis 等带六边形货币的玩法。", "ASA"],
  ["xp", "给准星目标经验", "GiveExpToTarget <Amount> <FromTribeShare> <PreventSharingWithTribe>", "给准星指向的玩家或恐龙发放经验；后两个参数填 0 或 1 控制是否按部落共享。", "PC"],
  ["xp", "直接发放 Boss 奖励", "DefeatBoss <PlayerID> <BossName> <Difficulty>", "给指定玩家发放某个 Boss 的击败奖励（解锁等级上限/战利品），不会真的生成 Boss 或建筑。", "PC"],
  ["xp", "解锁全部 Alpha Boss 奖励", "DefeatAllBosses <PlayerID>", "一次性发放全部 Alpha 级 Boss 的击败奖励，适合单机补全飞升前置；部分主机版本不可用。", "PC"],
  ["item", "修复全身装备耐久", "AddEquipmentDurability <Amount>", "为快捷栏和已装备的物品恢复耐久、护盾或电量；填 9999 可近似回满。", "ASA"],
  ["item", "清空指定玩家背包", "ClearPlayerInventory <PlayerID> <ClearInventory> <ClearSlotItems> <ClearEquipped>", "管理员清理指定玩家的背包、快捷栏或装备栏；后三项用 0/1 控制范围，操作前务必确认 PlayerID。", "PC"],
  ["dino", "冻结指定范围生物", "DestroyAOE <Category> <Radius>", "按半径清理指定类别（pawns / dinos / wild / tamed / structures / players）；破坏性极强，仅建议单机测试。", "PC"],
  ["dino", "强制受精蛋孵化", "HatchEgg", "让准星指向的受精蛋立刻完成孵化进度；仍需满足温度等孵化条件才会真正破壳。", "PC"],
  ["dino", "让目标恐龙下受精蛋", "GetEgg", "让准星指向的恐龙产下一枚受精蛋；部分恐龙会因此被激怒，注意安全。", "PC"],
  ["dino", "按档位生成整套生物", "GiveDinoSet <TierID> <0|Amount>", "按预设档位生成一整套生物；数量填 0 表示生成整套，适合快速布置场景。", "PC"],
  ["dino", "范围冻结所有生物", "FreezeAll", "冻结全图所有生物的 AI 与动作，便于拍照、建造或排查卡位；再次输入可解除（视版本而定）。", "PC"],
  ["dino", "清除目标恐龙低温症", "ClearCryoSickness", "清除准星指向恐龙的低温仓眩晕/低温症状态，使其立刻醒来可行动。", "PC"],
  ["world", "重置新手教程提示", "ClearTutorials", "清理已完成的教程标记，让游戏内新手提示可以重新出现。", "PC"],
  ["base", "切换作弊玩家状态", "SetCheatPlayer <true|false>", "开启或关闭「作弊玩家」状态；部分版本需要开启后作弊指令才会作用于玩家自身与坐骑。", "PC"],
  ["player", "固定大小角色", "ChangeSize <Size>", "调整当前角色的体型大小倍率，1 为默认大小、2 为两倍大；输入 1 可恢复。", "PC"],
  ["dino", "按类型销毁 Actor", "DestroyActors <Type> <ExactMatch>", "销毁指定类型的所有 Actor，ExactMatch 填 1 表示精确匹配类型名；破坏性极强，仅限单机测试。", "PC"],
  ["server", "移出免满员白名单", "DisallowPlayerToJoinNoCheck <SteamID>", "把指定 SteamID 从 PlayersJoinNoCheckList 白名单中移除，撤销其无视人数上限加入的权限。", "PC"],
  ["server", "管理员重命名玩家", "RenamePlayer <\"PlayerName\"> <NewName>", "管理员修改指定玩家的游戏名；原玩家名必须用英文双引号包住。", "PC"],
  ["server", "强制断开玩家", "KickPlayer <ArkID>", "把指定在线玩家踢出服务器；ArkID 可先用 ListPlayers 查询。", "PC"],
  ["server", "查询在线玩家", "ListPlayers", "列出服务器内所有在线玩家的名字、ArkID 与 SteamID，便于配合踢人/封禁/授权使用。", "PC"],
  ["world", "切换到昼夜指定时间", "SetTimeOfDay <HH:MM:SS>", "把世界时间直接设置到指定时刻，例如 12:00:00 为正午、00:00:00 为午夜。", "PC"],
  ["item", "给目标玩家刷物品", "GiveItemToPlayer <PlayerID> <Blueprint> <Amount> <Quality> <ForceBlueprint>", "管理员给指定玩家直接发放物品；Blueprint 写物品蓝图路径，最后一项填 0 表示物品、1 表示蓝图。", "PC"],
];

export const supplementalCommands: CommandEntry[] = supplementalRaw.map((c, i) => {
  const [cat, name, code, desc, tag] = c;
  return {
    id: `s${i}`,
    cat,
    name,
    code,
    desc,
    tag,
    search: [name, code, desc, tag, cat].join(" ").toLowerCase(),
  };
});
