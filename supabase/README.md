# Supabase 迁移文件

## 新增文件

```
supabase/
├── schema.sql              # 数据库表结构和 RLS 策略
├── schema-setup.md         # 建库详细说明文档
├── client.ts              # Supabase 客户端配置
├── api.ts                 # Supabase API 层实现
└── api-index.ts           # API 导出（支持 Mock/Supabase 切换）
```

## 根目录变更

```
familyTasks/
├── supabase/              # Supabase 相关文件
├── .env.example           # 环境变量模板
└── package.json            # 添加 @supabase/supabase-js
```

## 快速开始

### 1. 创建 Supabase 项目

访问 https://supabase.com/dashboard 创建新项目

### 2. 执行建库脚本

1. 打开 Supabase 控制台的 SQL Editor
2. 复制 `supabase/schema.sql` 内容
3. 点击 RUN 执行

### 3. 配置环境变量

```bash
# 复制模板
cp .env.example .env.local

# 编辑 .env.local，填入你的 Supabase 凭证
```

### 4. 安装依赖

```bash
npm install
```

### 5. 切换到 Supabase 模式

在 `.env.local` 中设置：
```bash
VITE_USE_SUPABASE=true
```

### 6. 运行应用

```bash
npm run dev
```

---

## 数据库表结构

### users（用户表）
- `id` (UUID, PK) - 用户唯一标识
- `email` (TEXT, UNIQUE) - 用户邮箱
- `username` (TEXT) - 用户名
- `avatar_url` (TEXT) - 头像 URL

### tasks（任务表）
- `id` (UUID, PK) - 任务唯一标识
- `user_id` (UUID, FK) - 关联用户
- `title` (TEXT) - 任务标题
- `reward_stars` (INT, 1-10) - 奖励星星数
- `completed` (BOOLEAN) - 是否已完成
- `created_at` (TIMESTAMPTZ) - 创建时间
- `completed_at` (TIMESTAMPTZ) - 完成时间

### star_logs（星星日志表）
- `id` (UUID, PK) - 日志唯一标识
- `user_id` (UUID, FK) - 关联用户
- `task_id` (UUID, FK) - 关联任务
- `task_title` (TEXT) - 任务标题
- `stars` (INT) - 获得星星数
- `timestamp` (TIMESTAMPTZ) - 获取时间

---

## API 变更

### 旧 Mock API

```typescript
getTasks() → LocalStorage 读取
createTask() → 内存数组插入
completeTask() → 内存数组更新 + 插入日志
getStarStats() → 本地聚合计算
```

### 新 Supabase API

```typescript
getTasks() → tasks 表查询（按用户过滤）
createTask() → tasks 表插入
completeTask() → tasks 表更新 + star_logs 表插入
getStarStats() → star_logs 表聚合查询
新增：
  getCurrentUser() → 获取当前认证用户
  getSession() → 获取会话信息
  signOut() → 用户登出
```

---

## Row Level Security

| 表 | 策略 | 说明 |
|------|--------|------|
| users | 用户只能访问自己的数据 | 查看、插入、更新自己的档案 |
| tasks | 用户只能访问自己的任务 | 查看、插入、更新、删除自己的任务 |
| star_logs | 用户只能访问自己的日志 | 查看、插入自己的星星日志 |

---

## 切换机制

通过 `VITE_USE_SUPABASE` 环境变量控制 API 实现：

```typescript
// supabase/api-index.ts
const USE_SUPABASE = import.meta.env.VITE_USE_SUPABASE === 'true';
```

- `false`: 使用 Mock API + LocalStorage（默认）
- `true`: 使用 Supabase API

---

## 需要更新的代码

当前 Mock API 相关代码保留，不删除。通过环境变量控制使用哪个实现。
