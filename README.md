# ✨ AstroLens

> Unveil the cosmic blueprint of your existence through exact astronomical positioning and AI analysis.

AstroLens 是一款移动优先的占星 Web 应用，通过**自研天文计算引擎**实时推算行星位置与星盘，再利用 **AI（GPT-4o）** 生成灵性而精准的星象解读——全部在浏览器中完成，无需任何第三方天文 API。

---

## 🌌 核心特性

| 特性 | 描述 |
|------|------|
| **原生天文引擎** | 基于 J2000.0 历元的开普勒轨道模型，使用牛顿-拉弗森迭代求解开普勒方程，精度达 1–2° |
| **完整星盘** | 计算太阳、月亮、水星至海王星共 8 颗星体 + 上升点（ASC）的黄道经度与星座位置 |
| **月球摄动修正** | 包含出差、变差、年方程等 11 项主要摄动修正项 |
| **AI 星象解读** | 通过 Vercel AI SDK 流式调用 GPT-4o，生成中文占星解读 |
| **移动优先设计** | 深色 Glassmorphism 风格 UI，流畅动画，响应式布局 |
| **隐私安全** | 出生数据仅在本次会话中使用，不做任何持久化存储 |

---

## 📸 应用流程

```
首页（输入出生信息）  →  天文引擎计算星盘  →  展示行星位置  →  AI 流式生成解读
      BirthForm            engine.ts          ChartDisplay        AIReading
```

---

## 🏗️ 技术栈

- **框架**: [Next.js 14](https://nextjs.org/) (App Router)
- **语言**: TypeScript
- **样式**: [Tailwind CSS 3](https://tailwindcss.com/) + Glassmorphism 自定义样式
- **动画**: [Framer Motion](https://www.framer.com/motion/)
- **图标**: [Lucide React](https://lucide.dev/)
- **AI**: [Vercel AI SDK](https://sdk.vercel.ai/) + OpenAI GPT-4o
- **日期处理**: [date-fns](https://date-fns.org/) + date-fns-tz

---

## 📂 项目结构

```
astrology/
├── app/
│   ├── api/
│   │   └── astrology/
│   │       └── read/
│   │           └── route.ts      # AI 解读 API（流式响应）
│   ├── chart/
│   │   └── page.tsx              # 星盘结果页
│   ├── globals.css               # 全局样式 & 渐变背景
│   ├── layout.tsx                # 根布局（Inter 字体、SEO metadata）
│   └── page.tsx                  # 首页（出生信息表单）
├── components/
│   ├── AIReading.tsx             # AI 解读组件（流式渲染）
│   ├── BirthForm.tsx             # 出生信息输入表单
│   └── ChartDisplay.tsx          # 星盘可视化展示
├── lib/
│   ├── astrology/
│   │   └── engine.ts             # 🔭 核心天文计算引擎
│   └── utils.ts                  # cn() 样式工具函数
├── .env.example                  # 环境变量模板
├── tailwind.config.ts
├── tsconfig.json
├── next.config.mjs
└── package.json
```

---

## 🔭 天文引擎详解

`lib/astrology/engine.ts` 是本项目的核心，完全从零实现，无任何外部天文库依赖。

### 计算流程

1. **时间转换** — 将 JS `Date` 转为儒略日，再计算自 J2000.0 历元的天数 `d`
2. **轨道要素** — 使用 Paul Schlyter 简化模型，为每颗星体提供 6 个开普勒轨道根数 `(N, i, ω, a, e, M)`
3. **开普勒方程** — 通过 Newton-Raphson 迭代求解偏近点角 `E`
4. **真近点角** — 从偏近点角推导真近点角 `v` 和径向距离 `r`
5. **坐标转换** — 轨道平面 → 黄道直角坐标 → 黄经
6. **日心→地心** — 行星黄道坐标减去地球黄道坐标，得到地心视黄经
7. **月球修正** — 叠加出差、变差、年方程等摄动项
8. **上升点** — 基于本地恒星时和地理纬度，用 `atan2` 公式计算

### 支持的天体

| 天体 | 方法 | 精度 |
|------|------|------|
| ☉ 太阳 | 地球轨道 + 180° | ~0.5° |
| ☽ 月亮 | 开普勒 + 11 项摄动 | ~2° |
| ☿ 水星 – ♆ 海王星 | 日心→地心转换 | ~1–2° |
| ASC 上升点 | GMST + 黄赤交角公式 | ~1° |

### 限制

- 不包含冥王星（轨道过于不规则，简单开普勒模型无法准确描述）
- 宫位系统使用整宫制（Whole Sign）
- 远离 J2000.0 的日期精度会逐渐降低
- 不包含相位计算（可作为后处理扩展）

---

## 🚀 快速开始

### 前置要求

- [Node.js](https://nodejs.org/) >= 18
- OpenAI API Key（用于 AI 解读功能）

### 安装 & 运行

```bash
# 1. 克隆项目
git clone <repository-url>
cd astrology

# 2. 安装依赖
npm install

# 3. 配置环境变量
cp .env.example .env
# 编辑 .env，填入你的 OpenAI API Key

# 4. 启动开发服务器
npm run dev
```

应用将在 [http://localhost:3000](http://localhost:3000) 启动。

### 环境变量

| 变量 | 必填 | 默认值 | 描述 |
|------|------|--------|------|
| `OPENAI_API_KEY` | ✅ | — | OpenAI API 密钥 |
| `AI_MODEL` | ❌ | `gpt-4o` | 使用的 AI 模型 |

---

## 📜 可用脚本

```bash
npm run dev      # 启动开发服务器
npm run build    # 构建生产版本
npm run start    # 运行生产服务器
npm run lint     # 运行 ESLint 检查
```

---

## 🔮 使用方式

1. 打开应用首页
2. 输入你的**出生日期**和**出生时间**
3. 点击 **Get coordinates** 获取地理位置（或使用浏览器定位）
4. 点击 **Reveal Destiny** ✨
5. 查看你的完整星盘和 AI 生成的中文占星解读

---

## 📄 License

Private project.
