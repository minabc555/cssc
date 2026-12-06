# 五七查导航站（57cha 仿站）

按 https://www.57cha.com/ 的公开分类和工具数据重建的静态导航单页，可部署到 Cloudflare Pages / Workers。

## 文件结构

```
index.html        页面结构
css/style.css     样式
js/data.js        工具数据（8 分类 / 121 工具，含真实跳转链接）
js/main.js        渲染 + 搜索过滤 + 分类导航
images/hero.png   备用主视觉图（当前版本未直接使用）
parse_data.py     数据解析脚本（从抓取结果生成 data.js，一般无需运行）
preview.png       渲染效果截图
wrangler.toml     Workers 静态站部署配置（assets 指向根目录）
```

数据来源：WebFetch 抓取 57cha.com 首页，脚本 `parse_data.py` 将分类、工具名、描述、子域名链接解析为 `js/data.js`。每个工具卡片点击跳转到对应的官方子域名（如 `https://bmi.57cha.com`）。

## 功能

- 121 个工具，8 个分类：编程开发 / 身体健康 / 休闲娱乐 / 实用工具 / 交通出行 / 民俗文化 / 在线计算 / 教育工具
- 顶部实时搜索（匹配工具名 + 描述），显示命中数量
- 分类快捷导航（吸顶），点击平滑跳转
- 响应式布局，手机端自适应
- 纯静态，无后端、无构建步骤

## 部署到 Cloudflare

### 方式 A：Workers Builds（当前仓库用的方式）
仓库根目录已包含 `wrangler.toml`：
```toml
name = "cssc"
compatibility_date = "2025-01-01"
[assets]
directory = "./"
```
`directory = "./"` 表示把仓库根目录当静态资源，`index.html` 是首页。连接 GitHub 后构建命令留空、部署命令默认 `npx wrangler deploy` 即可。

### 方式 B：Pages 项目
- 构建命令：留空
- 输出目录：`/`（index.html 在根目录）
- 得到 `https://项目名.pages.dev`

### 本地预览
```bash
python -m http.server 8899 --bind 127.0.0.1
```
打开 http://127.0.0.1:8899

## 说明

- 本站为演示导航页，工具版权归各自站点所有，链接跳转至官方站。
- 域名 `workers.dev` / `pages.dev` 在国内访问不稳定，正式使用建议绑定自有域名。
