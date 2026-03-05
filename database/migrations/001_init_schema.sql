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
