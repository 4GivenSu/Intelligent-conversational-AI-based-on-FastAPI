# 更新日志 (CHANGELOG)

本文件记录项目的历史更新版本，遵循 [语义化版本控制](https://semver.org/lang/zh-CN/) 规范。

---

## v1.0.0 - 2026-02-06

### 新增功能
- 初始版本：基于 FastAPI 构建 AI 聊天后端服务
- 集成 **Qwen 大模型**，通过 OpenAI 兼容接口调用
- 支持 **单轮聊天**功能
- 使用 **Pydantic v2** 进行请求/响应数据验证
- 模块化项目结构：
  - `app/main.py` - FastAPI 入口
  - `app/core/llm.py` - Qwen 模型封装
  - `app/api/chat.py` - 聊天接口
  - `app/schemas/chat.py` - 请求/响应模型
  - `app/services/chat_service.py` - 业务逻辑层
- 提供 **Swagger 文档** 方便接口测试

### 技术栈
- **FastAPI** - Web 框架
- **Uvicorn** - ASGI 服务器
- **OpenAI Python SDK** - Qwen 模型调用
- **Pydantic v2** - 数据验证与序列化
- **Python 3.10+**

### 注意事项
- Pydantic v2 中使用 `model_dump()` 代替 `dict()` 进行模型序列化
- Qwen 模型通过 **OpenAI 兼容接口** 调用，未来可替换为其他兼容模型
- 本版本仅支持单轮聊天，未来版本将增加多轮上下文管理和聊天记录入库功能