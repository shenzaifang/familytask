# 数据库设置指南

## 概述

本项目支持两种数据存储模式：
- **Mock 模式**（默认）：使用浏览器 localStorage，无需数据库
- **Supabase 模式**：使用 Supabase PostgreSQL 数据库

## 切换模式

在 `.env.local` 文件中修改 `VITE_USE_SUPABASE` 配置：

```bash
# 使用 Mock 模式
VITE_USE_SUPABASE=false

# 使用 Supabase 模式
VITE_USE_SUPABASE=true
```

## Supabase 数据库设置

### 1. 创建数据库表

登录 Supabase Dashboard，进入 SQL Editor，执行以下脚本：

```sql
-- 创建任务表
CREATE TABLE IF NOT EXISTS tasks (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  reward_stars INTEGER NOT NULL CHECK (reward_stars > 0),
  completed BOOLEAN DEFAULT FALSE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  completed_at TIMESTAMP WITH TIME ZONE
);

-- 创建星星日志表
CREATE TABLE IF NOT EXISTS star_logs (
  id TEXT PRIMARY KEY,
  task_id TEXT NOT NULL,
  task_title TEXT NOT NULL,
  stars INTEGER NOT NULL CHECK (stars > 0),
  timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- 启用行级安全
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE star_logs ENABLE ROW LEVEL SECURITY;

-- 设置任务表的安全策略
-- 允许所有用户读取任务
CREATE POLICY "Tasks are viewable by everyone."
  ON tasks FOR SELECT USING (true);

-- 允许所有用户创建任务
CREATE POLICY "Anyone can create tasks."
  ON tasks FOR INSERT WITH CHECK (true);

-- 允许所有用户更新任务
CREATE POLICY "Anyone can update tasks."
  ON tasks FOR UPDATE USING (true);

-- 设置星星日志表的安全策略
-- 允许所有用户读取星星日志
CREATE POLICY "Star logs are viewable by everyone."
  ON star_logs FOR SELECT USING (true);

-- 允许所有用户创建星星日志
CREATE POLICY "Anyone can create star logs."
  ON star_logs FOR INSERT WITH CHECK (true);

-- 创建索引以提高查询性能
CREATE INDEX IF NOT EXISTS idx_tasks_completed ON tasks(completed);
CREATE INDEX IF NOT EXISTS idx_tasks_created_at ON tasks(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_star_logs_timestamp ON star_logs(timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_star_logs_task_id ON star_logs(task_id);
```

或者直接运行 `database/migrations/001_init_schema.sql` 文件。

### 2. 添加 UUID 自动生成（必须执行）

执行 `database/migrations/002_add_uuid_auto.sql`，使数据库自动为新增记录生成 ID：

```sql
-- 创建 UUID 生成函数（如果不存在）
CREATE OR REPLACE FUNCTION public.handle_new_id()
RETURNS TRIGGER AS $$
BEGIN
  NEW.id = gen_random_uuid();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 为 tasks 表添加 ID 自动生成的触发器
DROP TRIGGER IF EXISTS on_tasks_insert ON public.tasks;

CREATE TRIGGER on_tasks_insert
  BEFORE INSERT ON public.tasks
  FOR EACH ROW
  WHEN (NEW.id IS NULL)
  EXECUTE FUNCTION public.handle_new_id();

-- 为 star_logs 表添加 ID 自动生成的触发器
DROP TRIGGER IF EXISTS on_star_logs_insert ON public.star_logs;

CREATE TRIGGER on_star_logs_insert
  BEFORE INSERT ON public.star_logs
  FOR EACH ROW
  WHEN (NEW.id IS NULL)
  EXECUTE FUNCTION public.handle_new_id();
```

### 3. 获取 API 凭据

在 Supabase Dashboard → Project Settings → API 获取：
- **Project URL**
- **anon/public key**

### 3. 配置环境变量

将凭据填入 `.env.local` 文件：

```bash
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_USE_SUPABASE=true
```

## 数据表结构

### tasks 表

| 字段 | 类型 | 说明 |
|-----|------|------|
| id | TEXT | 任务 ID（主键） |
| title | TEXT | 任务标题 |
| reward_stars | INTEGER | 奖励星星数 |
| completed | BOOLEAN | 是否完成 |
| created_at | TIMESTAMPTZ | 创建时间 |
| completed_at | TIMESTAMPTZ | 完成时间（可为空） |

### star_logs 表

| 字段 | 类型 | 说明 |
|-----|------|------|
| id | TEXT | 日志 ID（主键） |
| task_id | TEXT | 关联任务 ID |
| task_title | TEXT | 任务标题 |
| stars | INTEGER | 获得的星星数 |
| timestamp | TIMESTAMPTZ | 记录时间 |

## API 接口映射

| 前端方法 | 数据库操作 | 说明 |
|---------|-----------|------|
| `api.getTasks()` | `SELECT * FROM tasks` | 获取所有任务 |
| `api.createTask()` | `INSERT INTO tasks` | 创建任务 |
| `api.completeTask()` | `UPDATE tasks` + `INSERT INTO star_logs` | 完成任务并记录星星 |
| `api.getStarStats()` | `SELECT FROM star_logs` + 聚合 | 获取星星统计 |

## 验证设置

1. 设置 `VITE_USE_SUPABASE=true`
2. 运行 `npm run dev`
3. 创建一个任务
4. 在 Supabase Dashboard 的 Table Editor 中查看 `tasks` 表是否有新数据
5. 完成任务，查看 `star_logs` 表是否新增记录
