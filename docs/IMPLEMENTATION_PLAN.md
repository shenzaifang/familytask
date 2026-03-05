# 实施计划

## 项目概述

家庭目标管理 App - 一个帮助家长管理孩子任务并奖励星星的系统。

## 技术栈

| 技术 | 版本 | 用途 |
|------|------|------|
| React | 19.2.4 | UI 框架 |
| TypeScript | 5.9.3 | 类型安全 |
| Vite | 7.3.1 | 构建工具 |
| Zustand | 5.0.11 | 状态管理 |
| React Router | 7.13.1 | 路由 |
| Vitest | 3.2.4 | 测试框架 |

## 实施阶段

### Phase 1: 项目脚手架搭建 ✅

**目标**：初始化 React 开发环境

**任务**：
1. 安装 Vite 和 React 依赖
2. 配置 TypeScript
3. 设置目录结构
4. 配置路由
5. 设置状态管理

**交付物**：
- `vite.config.ts` - Vite 配置
- `tsconfig.json` - TypeScript 配置
- `index.html` - HTML 入口
- 目录结构：`src/{api,components,pages,types,contexts,utils,hooks,test}`

### Phase 2: 类型定义与 Mock 数据 ✅

**目标**：定义数据结构和 Mock API

**任务**：
1. 定义 TypeScript 类型
2. 创建本地存储工具
3. 创建 ID 生成工具
4. 实现 Mock API 层

**交付物**：
- `src/types/index.ts` - 类型定义
- `src/utils/storage.ts` - LocalStorage 工具
- `src/utils/id.ts` - ID 生成工具
- `src/api/mock.ts` - Mock API 实现
- `src/api/index.ts` - API 导出

### Phase 3: 状态管理 ✅

**目标**：实现应用级状态管理

**任务**：
1. 创建任务状态 store
2. 创建星星状态 store
3. 实现数据持久化集成

**交付物**：
- `src/contexts/useTasks.ts` - 任务状态管理
- `src/contexts/useStars.ts` - 星星状态管理

### Phase 4: 页面组件开发 ✅

**目标**：实现核心页面和组件

**任务**：
1. 添加任务表单组件
2. 任务列表组件
3. 任务项组件
4. 星星摘要组件
5. 星星日志列表组件
6. 任务管理页面
7. 星星统计页面

**交付物**：
- `src/components/AddTaskForm.tsx`
- `src/components/TaskList.tsx`
- `src/components/TaskItem.tsx`
- `src/components/StarSummary.tsx`
- `src/components/StarLogList.tsx`
- `src/pages/TasksPage.tsx`
- `src/pages/StatsPage.tsx`

### Phase 5: 样式与交互 ✅

**目标**：实现视觉设计和交互效果

**任务**：
1. 组件样式
2. 页面样式
3. 全局样式
4. 动画效果

**交付物**：
- `src/components/*.css` - 组件样式
- `src/pages/*.css` - 页面样式
- `src/index.css` - 全局样式

### Phase 6: 测试 ✅

**目标**：确保代码质量和功能正确性

**任务**：
1. 单元测试 - 工具函数
2. 单元测试 - API 层
3. 组件测试 - UI 组件
4. 集成测试 - 状态管理

**交付物**：
- `src/utils/*.test.ts`
- `src/api/*.test.ts`
- `src/components/*.test.tsx`
- 测试覆盖率 ≥ 80%

## 项目结构

```
familyTasks/
├── src/
│   ├── api/                   # API 层
│   │   ├── index.ts           # API 导出
│   │   └── mock.ts           # Mock API 实现
│   ├── components/             # React 组件
│   │   ├── AddTaskForm.tsx    # 添加任务表单
│   │   ├── TaskList.tsx       # 任务列表
│   │   ├── TaskItem.tsx       # 任务项
│   │   ├── StarSummary.tsx    # 星星摘要
│   │   └── StarLogList.tsx    # 星星日志列表
│   ├── contexts/              # Zustand 状态管理
│   │   ├── useTasks.ts       # 任务状态
│   │   └── useStars.ts       # 星星状态
│   ├── pages/                # 页面组件
│   │   ├── TasksPage.tsx      # 任务管理页
│   │   └── StatsPage.tsx      # 星星统计页
│   ├── types/                # TypeScript 类型
│   │   └── index.ts          # 类型定义
│   ├── utils/                # 工具函数
│   │   ├── id.ts            # ID 生成
│   │   └── storage.ts       # LocalStorage 工具
│   ├── test/                 # 测试配置
│   │   └── setup.ts         # 测试设置
│   ├── App.tsx              # 根组件
│   ├── main.tsx             # 入口文件
│   └── index.css            # 全局样式
├── dist/                   # 构建输出
├── docs/                   # 文档
├── features.yaml            # 功能规格
├── package.json           # 项目配置
├── vite.config.ts        # Vite 配置
├── tsconfig.json        # TypeScript 配置
└── vitest.config.ts    # 测试配置
```

## 开发命令

```bash
# 开发模式
npm run dev

# 构建生产版本
npm run build

# 预览构建结果
npm run preview

# 运行测试
npm test

# 运行测试并生成覆盖率
npm test -- --coverage
```

## 后续扩展方向

1. **用户系统** - 添加家长/孩子账号区分
2. **任务模板** - 常用任务快速添加
3. **星星兑换** - 兑换奖励功能
4. **多设备同步** - 后端 API 集成
5. **数据导出** - 备份和恢复功能
