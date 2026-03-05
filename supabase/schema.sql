-- =====================================================
-- 家庭目标管理 App - Supabase 数据库结构
-- =====================================================

-- 启用 UUID 扩展
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =====================================================
-- 1. 用户表 (users)
-- =====================================================
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  username TEXT,
  avatar_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- 2. 任务表 (tasks)
-- =====================================================
CREATE TABLE IF NOT EXISTS tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  reward_stars INTEGER NOT NULL DEFAULT 1 CHECK (reward_stars >= 1 AND reward_stars <= 10),
  completed BOOLEAN NOT NULL DEFAULT false,
  completed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 索引：按用户和时间查询
CREATE INDEX IF NOT EXISTS idx_tasks_user_created ON tasks(user_id, created_at DESC);

-- =====================================================
-- 3. 星星日志表 (star_logs)
-- =====================================================
CREATE TABLE IF NOT EXISTS star_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  task_id UUID NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
  task_title TEXT NOT NULL,
  stars INTEGER NOT NULL CHECK (stars > 0),
  timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 索引：按用户和时间查询
CREATE INDEX IF NOT EXISTS idx_star_logs_user_timestamp ON star_logs(user_id, timestamp DESC);

-- =====================================================
-- Row Level Security (RLS) 策略
-- =====================================================

-- 用户只能访问自己的数据
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- =====================================================
-- RLS 策略：用户表
-- =====================================================

-- 允许查看自己的用户信息
CREATE POLICY "Users can view own profile"
ON users FOR SELECT
USING (auth.uid() = id);

-- 允许创建自己的用户信息
CREATE POLICY "Users can insert own profile"
ON users FOR INSERT
WITH CHECK ((auth.uid()) = id);

-- 允许更新自己的用户信息
CREATE POLICY "Users can update own profile"
ON users FOR UPDATE
USING (auth.uid() = id);

-- 启用策略
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- =====================================================
-- RLS 策略：任务表
-- =====================================================

ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;

-- 允许查看自己的任务
CREATE POLICY "Users can view own tasks"
ON tasks FOR SELECT
USING (auth.uid() = user_id);

-- 允许创建自己的任务
CREATE POLICY "Users can insert own tasks"
ON tasks FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- 允许更新自己的任务
CREATE POLICY "Users can update own tasks"
ON tasks FOR UPDATE
USING (auth.uid() = user_id);

-- 允许删除自己的任务
CREATE POLICY "Users can delete own tasks"
ON tasks FOR DELETE
USING (auth.uid() = user_id);

-- 启用策略
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;

-- =====================================================
-- RLS 策略：星星日志表
-- =====================================================

ALTER TABLE star_logs ENABLE ROW LEVEL SECURITY;

-- 允许查看自己的星星日志
CREATE POLICY "Users can view own star logs"
ON star_logs FOR SELECT
USING (auth.uid() = user_id);

-- 允许创建自己的星星日志（通过完成任务自动创建）
CREATE POLICY "Users can insert own star logs"
ON star_logs FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- 启用策略
ALTER TABLE star_logs ENABLE ROW LEVEL SECURITY;

-- =====================================================
-- 触发器：完成任务时自动创建星星日志
-- =====================================================
CREATE OR REPLACE FUNCTION auto_create_star_log()
RETURNS TRIGGER AS $$
BEGIN
  -- 触发器逻辑将在应用层处理，这里仅作为预留
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- =====================================================
-- 函数：获取用户的任务统计
-- =====================================================
CREATE OR REPLACE FUNCTION get_user_task_stats(user_id_param UUID)
RETURNS TABLE (
  total_tasks INTEGER,
  completed_tasks INTEGER,
  total_stars INTEGER
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    COUNT(*) as total_tasks,
    COUNT(*) FILTER (WHERE completed = true) as completed_tasks,
    COALESCE(
      (SELECT COALESCE(SUM(stars), 0) FROM star_logs WHERE user_id = user_id_param),
      0
    ) as total_stars;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =====================================================
-- 实时视图：待完成任务列表
-- =====================================================
CREATE OR REPLACE VIEW pending_tasks_view AS
SELECT
  t.id,
  t.user_id,
  t.title,
  t.reward_stars,
  t.created_at
FROM tasks t
WHERE t.completed = false;

-- =====================================================
-- 实时视图：已完成任务列表
-- =====================================================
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

-- =====================================================
-- 实时视图：星星统计
-- =====================================================
CREATE OR REPLACE VIEW star_stats_view AS
SELECT
  sl.user_id,
  COUNT(*) as total_logs,
  COALESCE(SUM(sl.stars), 0) as total_stars,
  MAX(sl.timestamp) as last_earned_at
FROM star_logs sl
GROUP BY sl.user_id;

-- =====================================================
-- 初始化数据（可选 - 用于测试）
-- =====================================================
-- INSERT INTO users (id, email, username, created_at)
-- VALUES
--   (gen_random_uuid(), 'demo@example.com', 'demo_user', NOW());

-- =====================================================
-- 完成提示
-- =====================================================
-- 1. 在 Supabase 控制台的 SQL Editor 中运行此脚本
-- 2. 确认所有表创建成功
-- 3. 检查 RLS 策略是否正确应用
-- 4. 在 Table Editor 中验证表结构
