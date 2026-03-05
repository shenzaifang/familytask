# 文件定位

## 目录结构

```
familyTasks/
├── src/
│   ├── api/
│   ├── components/
│   ├── contexts/
│   ├── pages/
│   ├── types/
│   ├── utils/
│   ├── test/
│   └── *.tsx / *.ts
├── dist/
├── docs/
└── 配置文件
```

## API 层

| 文件 | 路径 | 说明 |
|------|------|------|
| API 导出 | `src/api/index.ts` | 导出所有 API 函数 |
| Mock 实现 | `src/api/mock.ts` | Mock API 层实现 |
| Mock 测试 | `src/api/mock.test.ts` | API 层测试 |

## 组件层

| 文件 | 路径 | 说明 |
|------|------|------|
| 添加任务表单 | `src/components/AddTaskForm.tsx` | 家长添加任务的表单 |
| 添加任务样式 | `src/components/AddTaskForm.css` | 表单样式 |
| 任务列表 | `src/components/TaskList.tsx` | 任务列表展示 |
| 任务列表样式 | `src/components/TaskList.css` | 列表样式 |
| 任务项 | `src/components/TaskItem.tsx` | 单个任务组件 |
| 星星摘要 | `src/components/StarSummary.tsx` | 星星总数展示 |
| 星星摘要样式 | `src/components/StarSummary.css` | 摘要样式 |
| 星星日志列表 | `src/components/StarLogList.tsx` | 星星获取日志 |
| 星星日志样式 | `src/components/StarLogList.css` | 日志样式 |

## 状态管理

| 文件 | 路径 | 说明 |
|------|------|------|
| 任务状态 | `src/contexts/useTasks.ts` | 任务相关的 Zustand store |
| 星星状态 | `src/contexts/useStars.ts` | 星星相关的 Zustand store |

## 页面层

| 文件 | 路径 | 说明 |
|------|------|------|
| 任务页面 | `src/pages/TasksPage.tsx` | 任务管理页面 |
| 任务页面样式 | `src/pages/TasksPage.css` | 页面样式 |
| 统计页面 | `src/pages/StatsPage.tsx` | 星星统计页面 |
| 统计页面样式 | `src/pages/StatsPage.css` | 页面样式 |

## 类型定义

| 文件 | 路径 | 说明 |
|------|------|------|
| 类型定义 | `src/types/index.ts` | 所有 TypeScript 类型 |

## 工具函数

| 文件 | 路径 | 说明 |
|------|------|------|
| ID 生成 | `src/utils/id.ts` | UUID 生成工具 |
| ID 测试 | `src/utils/id.test.ts` | ID 生成测试 |
| 存储 | `src/utils/storage.ts` | LocalStorage 工具 |
| 存储测试 | `src/utils/storage.test.ts` | 存储工具测试 |

## 核心文件

| 文件 | 路径 | 说明 |
|------|------|------|
| 应用入口 | `src/main.tsx` | React 应用入口 |
| 根组件 | `src/App.tsx` | 应用根组件，包含路由 |
| 全局样式 | `src/index.css` | 全局 CSS 样式 |

## 测试配置

| 文件 | 路径 | 说明 |
|------|------|------|
| 测试设置 | `src/test/setup.ts` | Vitest 测试配置 |
| 组件测试 | `src/components/AddTaskForm.test.tsx` | 添加任务表单测试 |
| 组件测试 | `src/components/TaskItem.test.tsx` | 任务项测试 |

## 配置文件

| 文件 | 路径 | 说明 |
|------|------|------|
| 项目配置 | `package.json` | NPM 配置、依赖、脚本 |
| Vite 配置 | `vite.config.ts` | Vite 构建配置 |
| TS 配置 | `tsconfig.json` | TypeScript 编译配置 |
| TS 配置 | `tsconfig.node.json` | Node 环境 TS 配置 |
| 测试配置 | `vitest.config.ts` | Vitest 测试配置 |

## 文档

| 文件 | 路径 | 说明 |
|------|------|------|
| 功能规格 | `features.yaml` | 用户故事、功能点、交互方案 |
| 实施计划 | `docs/IMPLEMENTATION_PLAN.md` | 项目实施计划 |
| 文件定位 | `docs/FILE_LOCATIONS.md` | 本文档 |
| 验收标准 | `docs/ACCEPTANCE_CRITERIA.md` | 验收标准 |

## 数据流

### 任务创建流程
```
AddTaskForm.tsx
  → useTasks.createTask()
    → api.createTask() (mock.ts)
      → storage.ts (持久化)
  → TaskList 更新
```

### 任务完成流程
```
TaskItem.tsx (点击完成)
  → useTasks.completeTask()
    → api.completeTask() (mock.ts)
      → 创建 StarLog
      → storage.ts (持久化)
  → Task 更新状态
  → useStars.refreshStats() (更新星星统计)
```

### 星星统计加载
```
StatsPage.tsx
  → useStars.loadStats()
    → api.getStarStats() (mock.ts)
      → 从 storage.ts 读取
  → StarSummary & StarLogList 更新
```
