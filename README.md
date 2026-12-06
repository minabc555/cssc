# 五七查导航站（57cha 仿站）

按 https://www.57cha.com/ 的公开分类和工具数据重建的静态导航单页，可部署到 Cloudflare Pages / Workers。

## 文件结构

```
index.html        首页（工具导航，121 个工具）
tools.html        站内工具运行页
css/style.css     首页样式
css/tools.css     工具页样式
js/data.js        工具数据（8 分类 / 121 工具，含真实链接）
js/main.js        首页渲染 + 搜索 + 分类导航
js/tools.js       20 个编程工具的完整实现（纯前端）+ 工具页路由
images/hero.png   备用主视觉图（当前版本未直接使用）
parse_data.py     数据解析脚本（一般无需运行）
preview.png       渲染效果截图
wrangler.toml     Workers 静态站部署配置（assets 指向根目录）
```

数据来源：WebFetch 抓取 57cha.com 首页，脚本 `parse_data.py` 将分类、工具名、描述、子域名链接解析为 `js/data.js`。每个工具卡片点击跳转到对应的官方子域名（如 `https://bmi.57cha.com`）。

## 功能

- 121 个工具，8 个分类：编程开发 / 身体健康 / 休闲娱乐 / 实用工具 / 交通出行 / 民俗文化 / 在线计算 / 教育工具
- **编程开发 20 个工具已做成站内可用**（卡片标"站内"标签），点击不跳走，在你的域名下直接运行：
  1. HTML/CSS/JS 在线运行　2. 随机数生成器　3. 字符串转数组　4. 密码生成器　5. Unix 时间戳转换
  6. JS&HTML格式化　7. CSS格式化　8. 文本去重　9. 文本倒序　10. Base64 编码解码
  11. 文本对比（LCS 差异高亮）　12. 网站缩略图（简化版：生成信息卡片）　13. 文本筛选（正则）　14. MD5 加密（32/16 位）
  15. 文本添加行号　16. 统计重复行数　17. 文本随机打乱　18. JSON 格式化　19. Unicode 转换　20. ICO 图标制作
- 其余 101 个工具暂跳官方站（后续批次逐步站内化）
- 顶部实时搜索（匹配工具名 + 描述），显示命中数量
- 分类快捷导航（吸顶），响应式布局
- 纯静态，无后端、无构建步骤

## 工具页说明

`tools.html#工具id` 是通用工具容器，左侧工具列表 + 右侧工作区，通过 hash 路由切换。所有计算在浏览器本地完成，数据不上传。已验证：MD5 结果符合标准值、Base64 正确处理中文。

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
