import { beforeEach, describe, expect, it, vi } from "vitest";

const mem = new Map<string, string>();

function installStorage(): void {
  mem.clear();
  vi.stubGlobal("localStorage", {
    getItem: (k: string) => mem.get(k) ?? null,
    setItem: (k: string, v: string) => void mem.set(k, String(v)),
    removeItem: (k: string) => void mem.delete(k),
    clear: () => mem.clear(),
  });
}

async function freshStore() {
  vi.resetModules();
  const store = await import("@/utils/store");
  // watch 默认 flush: pre，等一个微任务让持久化写入执行
  await Promise.resolve();
  return store;
}

beforeEach(() => {
  installStorage();
});

const draft = (key: string, title = "测试指令") => ({ key, type: "cmd" as const, title, sub: "god", cmd: "cheat god" });

describe("store 持久化与收藏", () => {
  it("初始状态为空、提示音默认开启", async () => {
    const s = await freshStore();
    expect(s.state.favorites).toEqual([]);
    expect(s.state.recent).toEqual([]);
    expect(s.state.copied).toBe(0);
    expect(s.state.sound).toBe(true);
  });

  it("toggleFav：收藏 / 取消收藏，并写入 localStorage", async () => {
    const s = await freshStore();
    expect(s.isFav("cmd:c0")).toBe(false);
    expect(s.toggleFav(draft("cmd:c0"))).toBe(true);
    expect(s.isFav("cmd:c0")).toBe(true);
    expect(s.state.favorites).toHaveLength(1);
    expect(s.state.favorites[0].key).toBe("cmd:c0");
    expect(typeof s.state.favorites[0].ts).toBe("number");
    await Promise.resolve();
    const saved = JSON.parse(mem.get("ark-command-hub:v1") ?? "{}");
    expect(saved.favorites).toHaveLength(1);
    expect(s.toggleFav(draft("cmd:c0"))).toBe(false);
    expect(s.isFav("cmd:c0")).toBe(false);
    expect(s.state.favorites).toHaveLength(0);
  });

  it("新收藏排在最前；clearFavorites 清空", async () => {
    const s = await freshStore();
    s.toggleFav(draft("cmd:a"));
    s.toggleFav(draft("cmd:b"));
    s.toggleFav(draft("cmd:c"));
    expect(s.state.favorites.map((f) => f.key)).toEqual(["cmd:c", "cmd:b", "cmd:a"]);
    s.clearFavorites();
    expect(s.state.favorites).toEqual([]);
  });

  it("pushRecent：按 key 去重、最近的在最前、最多保留 18 条", async () => {
    const s = await freshStore();
    for (let i = 0; i < 25; i++) {
      s.pushRecent({ ...draft(`cmd:${i}`, `指令${i}`), ts: i });
    }
    expect(s.state.recent).toHaveLength(18);
    expect(s.state.recent[0].key).toBe("cmd:24");
    expect(s.state.recent[17].key).toBe("cmd:7");
    s.pushRecent({ ...draft("cmd:10", "指令10-再次"), ts: 999 });
    expect(s.state.recent).toHaveLength(18);
    expect(s.state.recent[0]).toMatchObject({ key: "cmd:10", title: "指令10-再次", ts: 999 });
    expect(s.state.recent.filter((r) => r.key === "cmd:10")).toHaveLength(1);
    s.clearRecent();
    expect(s.state.recent).toEqual([]);
  });

  it("recordCopied 累计次数；toggleSound 切换并持久化", async () => {
    const s = await freshStore();
    s.recordCopied();
    s.recordCopied();
    s.recordCopied();
    expect(s.state.copied).toBe(3);
    s.toggleSound();
    expect(s.state.sound).toBe(false);
    await Promise.resolve();
    const saved = JSON.parse(mem.get("ark-command-hub:v1") ?? "{}");
    expect(saved.copied).toBe(3);
    expect(saved.sound).toBe(false);
    s.toggleSound();
    expect(s.state.sound).toBe(true);
  });

  it("重新加载模块时从 localStorage 恢复状态", async () => {
    mem.set(
      "ark-command-hub:v1",
      JSON.stringify({
        favorites: [{ ...draft("cmd:x", "持久化指令"), ts: 1 }],
        recent: [],
        copied: 9,
        sound: false,
      }),
    );
    const s = await freshStore();
    expect(s.state.favorites).toHaveLength(1);
    expect(s.state.favorites[0].title).toBe("持久化指令");
    expect(s.state.copied).toBe(9);
    expect(s.state.sound).toBe(false);
  });

  it("localStorage 内容损坏时安全回退到默认值", async () => {
    mem.set("ark-command-hub:v1", "{ not json");
    const s = await freshStore();
    expect(s.state.favorites).toEqual([]);
    expect(s.state.copied).toBe(0);
    expect(s.state.sound).toBe(true);

    vi.resetModules();
    mem.set("ark-command-hub:v1", JSON.stringify({ favorites: "oops", recent: 5, copied: "x", sound: 1 }));
    const s2 = await import("@/utils/store");
    expect(s2.state.favorites).toEqual([]);
    expect(s2.state.recent).toEqual([]);
    expect(s2.state.copied).toBe(0);
    expect(s2.state.sound).toBe(true);
  });
});
