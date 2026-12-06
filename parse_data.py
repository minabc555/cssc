# -*- coding: utf-8 -*-
"""从 WebFetch 抓取结果解析出工具分类数据，生成 js/data.js"""
import re, json, io

SRC = r"C:/Users/Administrator/.workbuddy/projects/c-Users-Administrator-WorkBuddy-2026-12-05-19-24-47/b8a966a0-8304-4a63-a7c5-40cad2cfd55e/tool-results/chatcmpl-tool-808f295e3ff534c1-aa607b92.txt"
OUT = r"C:/Users/Administrator/WorkBuddy/2026-12-05-19-24-47/57cha-nav/js/data.js"

with io.open(SRC, encoding="utf-8") as f:
    text = f.read()

lines = text.split("\n")

# 分类名 -> 图标(emoji) -> 主题色
CATS = [
    ("编程开发", "</>", "#6366f1"),
    ("身体健康", "+", "#10b981"),
    ("休闲娱乐", "*", "#f59e0b"),
    ("实用工具", "#", "#3b82f6"),
    ("交通出行", ">", "#06b6d4"),
    ("民俗文化", "*", "#ec4899"),
    ("在线计算", "=", "#8b5cf6"),
    ("教育工具", "$", "#ef4444"),
]

categories = []
cur = None
# 匹配形如: - [**名称**  \  \n  描述](url)
pat = re.compile(r"- \[\*\*(.+?)\*\*\s*\\\s*\n?\s*\\\s*\n?\s*(.+?)\]\((https?://[^)]+)\)", re.S)
# 更宽松：逐行处理
i = 0
cat_idx = 0
while i < len(lines):
    ln = lines[i].strip()
    # 分类标题行: "- 身体健康"
    m = re.match(r"^- ([^\[\*][^*]{1,12})$", ln)
    if m and "http" not in ln:
        name = m.group(1).strip()
        # 用预定义顺序匹配
        icon, color = "#", "#3b82f6"
        for cn, ic, cl in CATS:
            if cn == name:
                icon, color = ic, cl
                break
        cur = {"name": name, "icon": icon, "color": color, "tools": []}
        categories.append(cur)
        i += 1
        continue
    # 工具条目起始: "- [**名称**"
    m = re.match(r"^- \[\*\*(.+?)\*\*", ln)
    if m:
        name = m.group(1).strip()
        # 收集接下来几行直到找到 ](url)
        block = ln
        j = i + 1
        while j < len(lines) and "](" not in block:
            block += "\n" + lines[j]
            j += 1
        um = re.search(r"\]\((https?://([^/)]+)[^)]*)\)", block)
        dm = re.search(r"\*\*\s*\\\s*\\\s*(.+?)\]\(", block, re.S)
        url = um.group(1) if um else ""
        # 描述：取 ** 之后到 ]( 之间的非空文本
        desc = ""
        if "](" in block:
            before = block.split("](")[0]
            parts = before.split("**")
            if len(parts) >= 2:
                desc = parts[-1].strip().strip("\\").strip()
        desc = re.sub(r"\s+", " ", desc).strip()
        if not desc:
            desc = name + " - 在线工具"
        tool = {"name": name, "desc": desc, "url": url}
        if cur is None:
            cur = {"name": "编程开发", "icon": "</>", "color": "#6366f1", "tools": []}
            categories.append(cur)
        cur["tools"].append(tool)
        i = j
        continue
    i += 1

# 清理每个分类名，确保图标颜色正确
for cat in categories:
    for cn, ic, cl in CATS:
        if cat["name"] == cn:
            cat["icon"], cat["color"] = ic, cl
            break

total = sum(len(c["tools"]) for c in categories)
print("分类数:", len(categories))
for c in categories:
    print("  %s: %d" % (c["name"], len(c["tools"])))
print("工具总数:", total)

js = "window.SITE_DATA = " + json.dumps(categories, ensure_ascii=False, indent=2) + ";\n"
with io.open(OUT, "w", encoding="utf-8") as f:
    f.write(js)
print("已写入:", OUT)
