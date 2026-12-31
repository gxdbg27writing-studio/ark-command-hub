# -*- coding: utf-8 -*-
"""ARK 指令终端 · UI 验收运行器

调用豆包 html skill 自带的 shot.py（CDP 驱动本机 Chrome），依次打开 dist/index.html，
在页面内执行 tests/ui_*.js 并汇总结果。不依赖 Python playwright。

用法:
  python tests/run_ui.py
可用环境变量 SHOT_PY 覆盖 shot.py 路径。
"""
import json
import os
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DEFAULT_SHOT = r"C:\Users\Administrator\AppData\Local\Doubao\User Data\Default\.doubao\agent_mode\workspace\.skills\html\scripts\shot.py"
SHOT = os.environ.get("SHOT_PY", DEFAULT_SHOT)

CASES = [
    ("桌面 · 首页 / 命令面板 / 指令库", "tests/ui_a_core.js", ["--only", "desktop", "--desktop", "1440x900"]),
    ("桌面 · 物品库 / 生物库", "tests/ui_b_items.js", ["--only", "desktop", "--desktop", "1440x900"]),
    ("桌面 · 连招库 / 词典 / 收藏夹 / 持久化", "tests/ui_c_combos_fav.js", ["--only", "desktop", "--desktop", "1440x900"]),
    ("桌面 · 剪贴板失败时的手动复制兜底", "tests/ui_d_manual_copy.js", ["--only", "desktop", "--desktop", "1440x900"]),
    ("桌面 · v1.1.0 新功能（Logo/免责/指令助手/指南/更新）", "tests/ui_e_features.js", ["--only", "desktop", "--desktop", "1440x900"]),
    ("桌面 · 布局审计（等高/间距/奇数尾项居中/对齐）", "tests/ui_layout.js", ["--only", "desktop", "--desktop", "1440x900"]),
    ("移动端 · 布局 / 导航 / 命令面板 / 物品库", "tests/ui_mobile.js", ["--only", "mobile", "--mobile", "390x844"]),
]


def run_case(name: str, js_file: str, args: list[str]) -> tuple[int, int, list[dict], str]:
    cmd = [sys.executable, SHOT, os.path.join("dist", "index.html"), *args, "--eval-file", js_file]
    proc = subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=120)
    out = proc.stdout + "\n" + proc.stderr if proc.stderr else proc.stdout
    payload = None
    for line in out.splitlines():
        s = line.strip()
        if s.startswith("eval:"):
            try:
                payload = json.loads(s[len("eval:"):].strip())
            except json.JSONDecodeError:
                payload = {"error": s[len("eval:"):].strip()}
            break
    if not payload or "result" not in payload:
        err = (payload or {}).get("error") or "\n".join(out.splitlines()[-6:])
        return 0, 0, [{"name": "脚本执行", "ok": False, "detail": err}], out
    res = payload["result"]
    if not isinstance(res, dict):
        return 0, 0, [{"name": "脚本返回", "ok": False, "detail": str(res)}], out
    failed = res.get("failed", [])
    if "consoleErrors" in out:
        m = [l for l in out.splitlines() if l.lower().startswith("consoleerrors")]
        if m and "0" not in m[0]:
            failed.append({"name": "控制台错误", "ok": False, "detail": m[0]})
    return int(res.get("passed", 0)), int(res.get("total", 0)), failed, out


def main() -> int:
    if not os.path.exists(SHOT):
        print("找不到 shot.py:", SHOT)
        return 2
    grand_total = grand_passed = 0
    all_failed = []
    for name, js_file, args in CASES:
        passed, total, failed, _ = run_case(name, js_file, args)
        grand_total += total
        grand_passed += passed
        status = "PASS" if total > 0 and not failed else "FAIL"
        print(f"[{status}] {name}: {passed}/{total}")
        for f in failed:
            print(f"   ✗ {f.get('name')}  →  {f.get('detail')}")
            all_failed.append((name, f))
    print(f"\n==== 合计 {grand_passed}/{grand_total} 通过，{len(all_failed)} 项失败 ====")
    return 0 if not all_failed and grand_total > 0 else 1


if __name__ == "__main__":
    sys.exit(main())
