import { describe, expect, it, beforeEach } from "vitest";
import { commands, stats, supplementalCount } from "@/data";
import { READY_SCENES, readyCommands } from "@/data/ready-commands";
import {
  CACHE_KEY,
  compareVersion,
  checkForUpdate,
  clearUpdateCache,
  currentVersion,
  normalizeRelease,
  parseVersion,
  plainNotes,
  RELEASE_API,
  REPO_URL,
} from "@/utils/update";

function memStorage(): Storage {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    clear: () => map.clear(),
    getItem: (k) => (map.has(k) ? map.get(k)! : null),
    key: (i) => Array.from(map.keys())[i] ?? null,
    removeItem: (k) => void map.delete(k),
    setItem: (k, v) => void map.set(k, String(v)),
  };
}

(globalThis as unknown as { localStorage: Storage }).localStorage = memStorage();

const releaseJson = {
  tag_name: "v1.2.0",
  name: "ARK 指令终端 v1.2.0",
  body: "## 更新内容\n- **新增** 测试条目\n- `fix` 修复问题",
  html_url: "https://github.com/gxdbg27writing-studio/ark-command-hub/releases/tag/v1.2.0",
  published_at: "2026-12-30T00:00:00Z",
  assets: [{ name: "ark-command-hub-v1.2.0.html", browser_download_url: "https://example.com/a.html", size: 2048 }],
};

function mockFetch(status: number, json: unknown) {
  return (async () => ({ ok: status >= 200 && status < 300, status, json: async () => json })) as unknown as typeof fetch;
}

beforeEach(() => clearUpdateCache());

describe("版本比较", () => {
  it("parseVersion 支持 v 前缀与非法值", () => {
    expect(parseVersion("v1.2.3")).toEqual([1, 2, 3]);
    expect(parseVersion("1.10.0-beta")).toEqual([1, 10, 0]);
    expect(parseVersion("abc")).toEqual([0, 0, 0]);
  });

  it("compareVersion 正确比较大版本与多位数字", () => {
    expect(compareVersion("1.2.0", "1.1.0")).toBe(1);
    expect(compareVersion("v1.10.0", "1.9.9")).toBe(1);
    expect(compareVersion("1.1.0", "1.1.0")).toBe(0);
    expect(compareVersion("1.0.9", "1.1.0")).toBe(-1);
  });

  it("normalizeRelease 提取版本、说明与资产，非法输入返回 null", () => {
    const r = normalizeRelease(releaseJson)!;
    expect(r.version).toBe("1.2.0");
    expect(r.assets[0]).toEqual({ name: "ark-command-hub-v1.2.0.html", url: "https://example.com/a.html", size: 2048 });
    expect(normalizeRelease(null)).toBeNull();
    expect(normalizeRelease({})).toBeNull();
  });

  it("plainNotes 清理 Markdown 且不保留 HTML 标签", () => {
    const t = plainNotes("## 标题\n- **加粗** 与 `代码`\n<script>alert(1)</script>");
    expect(t).toContain("标题");
    expect(t).toContain("加粗 与 代码");
    expect(t).toContain("<script>");
  });
});

describe("更新检查", () => {
  it("发现新版本时返回 hasUpdate 与资产列表", async () => {
    let calledUrl = "";
    const f = (async (url: string) => {
      calledUrl = url;
      return { ok: true, status: 200, json: async () => releaseJson };
    }) as unknown as typeof fetch;
    const res = await checkForUpdate({ current: "1.1.0", fetchImpl: f, now: () => 1_000 });
    expect(calledUrl).toBe(RELEASE_API);
    expect(res.status).toBe("hasUpdate");
    expect(res.latest?.version).toBe("1.2.0");
    expect(res.latest?.assets).toHaveLength(1);
  });

  it("同版本返回 upToDate，旧版本不会提示更新", async () => {
    const res = await checkForUpdate({ current: "1.2.0", fetchImpl: mockFetch(200, releaseJson), now: () => 1000 });
    expect(res.status).toBe("upToDate");
    const older = await checkForUpdate({ current: "2.0.0", fetchImpl: mockFetch(200, releaseJson), now: () => 1001, force: true });
    expect(older.status).toBe("upToDate");
  });

  it("404 返回 noRelease，其他 HTTP 错误返回 networkError", async () => {
    const a = await checkForUpdate({ current: "1.1.0", fetchImpl: mockFetch(404, {}), now: () => 1000 });
    expect(a.status).toBe("noRelease");
    clearUpdateCache();
    const b = await checkForUpdate({ current: "1.1.0", fetchImpl: mockFetch(500, {}), now: () => 1000 });
    expect(b.status).toBe("networkError");
    expect(b.message).toContain("500");
  });

  it("断网或超时安全降级为 networkError 而非抛错", async () => {
    const f = (async () => {
      throw new TypeError("Failed to fetch");
    }) as unknown as typeof fetch;
    const res = await checkForUpdate({ current: "1.1.0", fetchImpl: f, now: () => 1000 });
    expect(res.status).toBe("networkError");
    expect(res.message).toBeTruthy();
  });

  it("6 小时内命中缓存，force 或过期后重新联网", async () => {
    let calls = 0;
    const f = (async () => {
      calls += 1;
      return { ok: true, status: 200, json: async () => releaseJson };
    }) as unknown as typeof fetch;
    await checkForUpdate({ current: "1.1.0", fetchImpl: f, now: () => 1_000_000 });
    expect(calls).toBe(1);
    await checkForUpdate({ current: "1.1.0", fetchImpl: f, now: () => 1_000_000 + 60_000 });
    expect(calls).toBe(1);
    await checkForUpdate({ current: "1.1.0", fetchImpl: f, now: () => 1_000_000 + 6 * 60 * 60 * 1000 + 1 });
    expect(calls).toBe(2);
    await checkForUpdate({ current: "1.1.0", fetchImpl: f, now: () => 1_000_000 + 6 * 60 * 60 * 1000 + 2, force: true });
    expect(calls).toBe(3);
    expect(localStorage.getItem(CACHE_KEY)).toContain("1.2.0");
  });

  it("当前版本来自构建注入，仓库地址正确", () => {
    expect(currentVersion()).toBe("1.1.0");
    expect(REPO_URL).toBe("https://github.com/gxdbg27writing-studio/ark-command-hub");
  });
});

describe("v1.1.0 数据扩充与零基础成品指令", () => {
  it("联网补充指令已合并并去重（新增 11 条，总数 181）", () => {
    expect(supplementalCount).toBe(11);
    expect(stats.commands).toBe(181);
    const keys = commands.map((c) => c.code.trim().split(/\s+/)[0].replace(/^cheat$/i, "").toLowerCase());
    expect(new Set(keys).size).toBe(keys.length);
    for (const name of ["固定大小角色", "按类型销毁 Actor", "直接发放 Boss 奖励", "增加六边形货币", "重置新手教程提示"]) {
      expect(commands.some((c) => c.name === name), name).toBe(true);
    }
  });

  it("成品指令覆盖全部场景且字段完整、可直接复制", () => {
    expect(readyCommands.length).toBeGreaterThanOrEqual(40);
    expect(new Set(readyCommands.map((r) => r.id)).size).toBe(readyCommands.length);
    for (const scene of READY_SCENES) expect(readyCommands.some((r) => r.scene === scene), scene).toBe(true);
    for (const r of readyCommands) {
      expect(r.title.trim(), r.id).not.toBe("");
      expect(r.purpose.trim(), r.id).not.toBe("");
      expect(r.cmd.trim(), r.id).not.toBe("");
      expect(r.explain.length, r.id).toBeGreaterThan(0);
      expect(r.steps.length, r.id).toBeGreaterThan(0);
      expect(r.version.trim(), r.id).not.toBe("");
      expect(r.undo.trim(), r.id).not.toBe("");
      expect(r.risk.trim(), r.id).not.toBe("");
      for (const line of r.cmd.split("\n")) {
        expect(line, r.id).toMatch(/^(cheat|enablecheats)\s+\S+/);
        expect(line, r.id).not.toMatch(/cheat\s+cheat/i);
      }
      // 只有 r01 允许保留 <管理员密码> 占位符，其余成品指令必须可直接使用
      if (r.id !== "r01") expect(r.cmd, r.id).not.toMatch(/<[^>]+>/);
    }
    const r01 = readyCommands.find((r) => r.id === "r01")!;
    expect(r01.cmd).toBe("enablecheats <管理员密码>");
  });

  it("成品指令引用的关键代码与现有物品/指令数据一致", () => {
    const all = readyCommands.map((r) => r.cmd).join("\n");
    expect(all).toContain('GMSummon "Rex_Character_BP_C" 100');
    expect(all).toContain("cheat gfi PrimalItemResource_MetalIngot 100 0 0");
    expect(all).toContain("cheat gfi ArrowTranq 100 0 0");
    expect(all).toContain("cheat gfi PrimalItem_WeaponOneShotRifle 1 0 0");
    expect(all).toContain("cheat SetGodMode false");
    expect(all).toContain("cheat GiveArmorSet Tek 0");
  });
});
