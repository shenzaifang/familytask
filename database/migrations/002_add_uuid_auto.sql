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
