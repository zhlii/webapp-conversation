# Changelog

## [Unreleased]

### 新功能
- 支持多应用动态路由 `app/[appCode]/`，可通过 `/<code>` 访问不同应用
- 新增 `lib/app-config.ts` 提供应用配置管理能力
- 新增 `service/app-context.ts` 应用上下文服务

### 修复
- 优化 Markdown 流式渲染，提升大文本显示性能
- 修复文件上传组件在某些场景下的路径问题
- 修复 Sidebar 在窄屏下的布局问题

### 重构
- 重构聊天组件 `chat/index.tsx`，改进消息状态管理
- 重构主组件 `components/index.tsx`，优化组件结构
- 重构 Sidebar 组件，提升导航体验

### 其他
- 更新 i18n 多语言翻译（en, es, fr, ja, vi, zh）
- 改进 API 路由错误处理
- 更新依赖版本
