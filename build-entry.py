#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""构建入口：按依赖顺序读取并拼接 src/ 下模块，产出单文件 index.html。
   依赖顺序：styles → data → shell(html) → shell(router) → components → pages/subpages → bootstrap
   构建脚本实际读取每个被使用模块，保留初始化与注册逻辑；不复制页面冒充构建。"""
import os
import sys

ROOT = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(ROOT, "src")

# 按依赖顺序声明模块
STYLES = [
    "styles/tokens.css",
    "styles/shell.css",
    "styles/components.css",
    "styles/charts.css",
]
SHELL_HTML = "shell/shell.html"
SCRIPTS = [
    # 数据
    "data/mock.js",
    # shell：路由 / 全局状态
    "shell/router.js",
    # 通用组件
    "components/overlays.js",
    "components/charts.js",
    # 页面
    "pages/overview.js",
    "pages/catalog.js",
    "pages/logs.js",
    # 子页面
    "subpages/tool-detail.js",
    "subpages/trace-detail.js",
    # 启动
    "scripts/bootstrap.js",
]


def read(rel):
    path = os.path.join(SRC, rel)
    if not os.path.exists(path):
        print(f"[ERROR] 缺失模块：{rel}", file=sys.stderr)
        sys.exit(1)
    with open(path, "r", encoding="utf-8") as f:
        return f.read()


def build():
    css_blocks = []
    for s in STYLES:
        css_blocks.append(f"/* ===== {s} ===== */\n" + read(s))
    css = "\n\n".join(css_blocks)

    shell_html = read(SHELL_HTML)

    js_blocks = []
    for s in SCRIPTS:
        js_blocks.append(f"// ===== {s} =====\n" + read(s))
    js = "\n\n".join(js_blocks)

    html = f"""<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>智能风控 AI-Agent · 工具与管理平台（原型）</title>
<style>
{css}
</style>
</head>
<body>
{shell_html}
<script>
{js}
</script>
</body>
</html>
"""
    out = os.path.join(ROOT, "index.html")
    with open(out, "w", encoding="utf-8") as f:
        f.write(html)

    modules = len(STYLES) + 1 + len(SCRIPTS)
    print(f"[OK] 构建完成：{out}")
    print(f"[OK] 已组合模块 {modules} 个（CSS {len(STYLES)} · HTML 1 · JS {len(SCRIPTS)}）")
    print(f"[OK] 产物大小：{os.path.getsize(out)} bytes")


if __name__ == "__main__":
    build()
