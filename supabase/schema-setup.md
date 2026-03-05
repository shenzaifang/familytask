# Supabase 数据库建库指南

## 前置条件

1. [注册 Supabase 账号](https://supabase.com/dashboard)
2. 创建新项目
3. 等待数据库启动（通常 1-2 分钟）

---

## 建库步骤

### 1. 执行 SQL 脚本

**方式一：在 Supabase 控制台 SQL Editor 中运行**

1. 打开 SQL Editor
2. 复制 `supabase/schema.sql` 文件内容
3. 粘贴到 SQL Editor
4. 点击 **RUN** 执行
5. 检查执行结果，确认所有表创建成功

**方式二：使用 Supabase CLI（需要安装）**

```bash
# 安装 Supabase CLI
npm install -g supabase

# 登录
supabase login

# 链接项目
supabase link --project-ref YOUR_PROJECT_REF

# 推送数据库架构
supabase db push
```

---

## 数据库表结构

### users 表
| 字段 | 类型 | 说明 |
|------|------|------|
| id | UUID (PK) | 用户唯一标识 |
| email | TEXT (UNIQUE) | 用户邮箱 |
| username | TEXT | 用户名 |
| avatar_url | TEXT | 头像 URL |
| created_at | TIMESTAMPTZ | 创建时间 |
| updated_at | TIMESTAMPTZ | 更新时间 |

### tasks 表
| 字段 | 类型 | 说明 |
|------|------|------|
| id | UUID (PK) | 任务唯一标识 |
| user_id | UUID (FK) | 关联用户 |
| title | TEXT (NOT NULL) | 任务标题 |
| reward_stars | INTEGER (1-10) | 奖励星星数 |
| completed | BOOLEAN | 是否已完成 |
| completed_at | TIMESTAMPTZ | 完成时间 |
| created_at | TIMESTAMPTZ | 创建时间 |

### star_logs 表
| 字段 | 类型 | 说明 |
|------|------|------|
| id | UUID (PK) | 日志唯一标识 |
| user_id | UUID (FK) | 关联用户 |
| task_id | UUID (FK) | 关联任务 |
| task_title | TEXT (NOT NULL) | 任务标题（冗余字段） |
| stars | INTEGER (NOT NULL) | 获得星星数 |
| timestamp | TIMESTAMPTZ | 获取时间 |

---

## 行级安全 (RLS) 策略

### users 表
- `Users can view own profile`: 用户只能查看自己的信息
- `Users can insert own profile`: 用户只能创建自己的信息
- `Users can update own profile`: 用户只能更新自己的信息

### tasks 表
- `Users can view own tasks`: 用户只能查看自己的任务
- `Users can insert own tasks`: 用户只能创建自己的任务
- `Users can update own tasks`: 用户只能更新自己的任务
- `Users can delete own tasks`: 用户只能删除自己的任务

### star_logs 表
- `Users can view own star logs`: 用户只能查看自己的星星日志
- `Users can insert own star logs`: 用户只能创建自己的星星日志（完成任务时）

---

## 视图

### pending_tasks_view
显示所有待完成任务

```sql
CREATE OR REPLACE VIEW pending_tasks_view AS
SELECT
  t.id,
  t.user_id,
  t.title,
  t.reward_stars,
  t.created_at
FROM tasks t
WHERE t.completed = false;
```

### completed_tasks_view
显示所有已完成任务

```sql
CREATE OR REPLACE VIEW completed_tasks_view AS
SELECT
  t.id,
  t.user_id,
  t.title,
  t.reward_stars,
  t.completed_at,
  t.created_at
FROM tasks t
WHERE t.completed = true;
```

### star_stats_view
显示星星统计汇总

```sql
CREATE OR REPLACE VIEW star_stats_view AS
SELECT
  sl.user_id,
  COUNT(*) as total_logs,
  COALESCE(SUM(sl.stars), 0) as total_stars,
  MAX(sl.timestamp) as last_earned_at
FROM star_logs sl
GROUP BY sl.user_id;
```

---

## 环境变量

在项目根目录创建 `.env.local` 文件：

```bash
# Supabase 项目配置
VITE_SUPABASE_URL=your-project-url.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

**获取方式**：
1. 在 Supabase 控制台 → Project Settings → API
2. 复制 Project URL 和 anon/public key

---

## API 层对比

| 功能 | Mock API | Supabase API |
|------|-----------|---------------|
| getTasks | LocalStorage | `tasks` 表查询 |
| createTask | 内存数组 | `tasks` 表插入 |
| completeTask | 内存数组 | `tasks` 更新 + `star_logs` 插入 |
| getStarStats | 本地计算 | `star_logs` 表聚合查询 |
| clearAllData | LocalStorage 清除 | 需要手动实现或删除 |

---

## 迁移注意事项

1. **数据迁移**：首次迁移需要保留现有 LocalStorage 数据
2. **认证集成**：需要添加登录/注册流程
3. **错误处理**：Supabase API 有标准错误响应
4. **实时同步**：Supabase 支持实时订阅（可选功能）
5. **离线支持**：需要处理网络断开情况
