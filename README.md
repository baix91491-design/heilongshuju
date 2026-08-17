# Data Atlas 全球数据管理中心

一个用于上传、分类、跨国对比及按数量导出数据的数据库管理后台。

## 主要功能

- 上传 CSV、XLS 和 XLSX 文件
- 识别名称、分类、国家、数量、来源和日期字段
- 按国家和分类汇总、筛选及对比
- 按指定数量导出 CSV 数据
- 使用 Cloudflare D1 持久化保存数据
- 支持桌面端和移动端页面

## 本地运行

需要 Node.js 22.13 或更高版本。

```bash
npm install
npm run dev
```

完成后访问 `http://localhost:3000`。

## 构建检查

```bash
npm run build
```

数据库结构位于 `db/schema.ts`，迁移文件位于 `drizzle/`。
