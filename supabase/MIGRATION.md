# Supabase 迁移指南

## 概述

将家庭目标管理 App 从 Mock API + LocalStorage 迁移到 Supabase 后端 + Row Level Security。

---

## 新增文件

| 文件 | 说明 |
|------|------|
| `supabase/schema.sql` | 数据库表结构和 RLS 策略 |
| `supabase/schema-setup.md` | 建库详细说明 |
| `supabase/client.ts` | Supabase 客户端配置 |
| `supabase/api.ts` | Supabase API 实现 |
| `supabase/api-index.ts` | API 导出（支持切换 Mock/Supabase） |

---

## 数据库变更

### 新增表

#### 1. users 表
```sql
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  username TEXT,
  avatar_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

#### 2. tasks 表
```sql
CREATE TABLE IF NOT EXISTS tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  reward_stars INTEGER NOT NULL DEFAULT 1 CHECK (reward_stars >= 1 AND reward_stars <= 10),
  completed BOOLEAN NOT NULL DEFAULT false,
  completed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

#### 3. star_logs 表
```sql
CREATE TABLE IF NOT EXISTS star_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  task_id UUID NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
  task_title TEXT NOT NULL,
  stars INTEGER NOT NULL CHECK (stars > 0),
  timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### 字段映射

| 原类型 | Supabase 字段 | 变更 |
|----------|--------------|------|
| Task.id | id (UUID) | String → UUID |
| Task.createdAt | created_at (TIMESTAMPTZ) | Date → String |
| Task.completedAt | completed_at (TIMESTAMPTZ) | Date → String |
| Task.rewardStars | reward_stars (INTEGER) | 不变 |
| StarLog.timestamp | timestamp (TIMESTAMPTZ) | Date → String |

---

## API 层变更

### 旧 Mock API

```typescript
// src/api/mock.ts
export function getTasks(): ApiResponse<Task[]>
export function createTask(request: CreateTaskRequest): ApiResponse<Task>
export function completeTask(taskId: string): ApiResponse<{ task: Task; starLog: StarLog }>
export function getStarStats(): ApiResponse<StarStats>
```

### 新 Supabase API

```typescript
// supabase/api.ts
export async function getTasks(): Promise<ApiResponse<Task[]>>
export async function createTask(request: CreateTaskRequest): Promise<ApiResponse<Task>>
export async function completeTask(taskId: string): Promise<ApiResponse<{ task: Task; starLog: StarLog }>>
export async function getStarStats(): Promise<ApiResponse<StarStats>>
// 新增认证相关函数
export async function getCurrentUser()
export async function getSession()
export async function signOut()
```

---

## 切换机制

通过环境变量 `VITE_USE_SUPABASE` 控制使用哪个 API：

```typescript
// supabase/api-index.ts
const USE_SUPABASE = import.meta.env.VITE_USE_SUPABASE === 'true';

if (USE_SUPABASE) {
  // 使用 Supabase API
} else {
  // 使用 Mock API
}
```

---

## 迁移步骤

### Phase 1: Supabase 项目设置

1. [注册/登录 Supabase](https://supabase.com/dashboard)
2. 创建新项目
3. 等待数据库启动
4. 打开 SQL Editor
5. 粘贴 `supabase/schema.sql` 内容
6. 点击 RUN 执行建库

### Phase 2: 配置环境变量

1. 复制 Project URL 和 Anon Key
2. 在项目根目录创建 `.env.local`：
   ```bash
   VITE_SUPABASE_URL=your-project-url.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key
   VITE_USE_SUPABASE=true
   ```

### Phase 3: 代码集成

1. 安装 Supabase SDK：
   ```bash
   npm install @supabase/supabase-js
   ```

2. 更新 `src/api/index.ts`：
   ```typescript
   // 替换为
   export * from '../supabase/api-index';
   ```

3. 更新状态管理使用新的 API 函数签名

### Phase 4: 数据迁移（可选）

如需保留现有 LocalStorage 数据，可创建迁移脚本。

---

## 功能变更

| 功能 | 变更说明 |
|------|----------|
| 任务列表 | 从 LocalStorage 读取改为 Supabase 查询 |
| 创建任务 | 内存数组插入改为 Supabase 插入 |
| 完成任务 | 更新本地数据 + 创建日志改为 Supabase 事务 |
| 星星统计 | 本地聚合改为 Supabase 聚合查询 |

---

## Row Level Security

所有数据表都启用了 RLS：

- `users` 表：用户只能访问自己的数据
- `tasks` 表：用户只能访问自己的任务（增删改查）
- `star_logs` 表：用户只能访问自己的日志（查看和创建）

---

## 回滚方案

如需回滚到 Mock API：

```bash
# 1. 修改环境变量
VITE_USE_SUPABASE=false

# 2. 不需要重启，Vite 会自动读取
```

---

## 测试建议

### Mock 模式测试
```bash
VITE_USE_SUPABASE=false npm test
```

### Supabase 模式测试
```bash
VITE_USE_SUPABASE=true npm test
```

创建测试用例覆盖：
1. 认证流程（登录/登出）
2. 任务 CRUD 操作
3. 星星统计聚合
4. 错误处理
5. 权限验证
