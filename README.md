# AI 聊天后端服务 (FastAPI + Qwen) 

基于 **FastAPI** 构建的 AI 聊天后端服务，使用 OpenAI 兼容的 SDK 调用 **通义千问（Qwen）** 大模型。  
本项目为智能聊天系统打下基础，后续可扩展上下文管理、聊天记录存储等功能。

## 🚀 功能特性 (v1.0.0)

- 基于 FastAPI 的 **RESTful API**
- 集成 **Qwen 大模型**，通过 OpenAI 兼容接口调用
- 支持 **单轮对话**
- 使用 Pydantic v2 进行请求/响应数据验证
- 模块化项目结构，易于扩展
- 可为多轮对话或知识问答系统提供基础架构

---

## 🛠 技术栈

- **FastAPI** – Web 框架
- **Uvicorn** – ASGI 服务器
- **OpenAI Python SDK** – Qwen 模型调用
- **Pydantic v2** – 数据验证与序列化
- **Python 3.13.11**  

---

## ⚡ 安装依赖

~~~bash
pip install -r requirements.txt
~~~

------

## 配置环境变量

- 本项目支持系统环境变量，具体位置如下

  /FastAPIProject/core/config.py

  DASHSCOPE_API_KEY  =  你的 API_KEY

  ------

## 启动服务

~~~
uvicorn app.main:app --reload
~~~

------

## 📦API接口示例

**接口：**POST /chat

**请求示例：**

~~~json
{
  "messages": [
    {
      "role": "user",
      "content": "头孢克肟是什么药？"
    }
  ]
}
~~~

**响应示例：**

~~~json
{
  "reply": "头孢克肟是一种口服的头孢菌素类抗生素，常用于治疗呼吸道、泌尿道等细菌感染。"
}
~~~



## 项目结构目录

~~~text
├── main.py               # FastAPI 入口
├── core/
│   ├── config.py         # 配置与环境变量
│   └── llm.py            # Qwen 模型封装
├── api/
│   └── chat.py           # 聊天接口
├── schemas/
│   └── chat.py           # Pydantic 请求/响应模型
├── frontend/             # Web 前端界面
│   ├── index.html        # 聊天页面
│   ├── css/style.css     # 样式（响应式 + 暗色模式）
│   ├── js/config.js      # API 端点配置
│   ├── js/app.js         # 聊天逻辑
│   └── README.md         # 前端文档
├── requirements.txt      # 依赖包
├── CHANGELOG.md          # 更新日志
└── README.md
~~~

---

## 🌐 前端使用

项目附带完整的 Web 前端，无需任何构建工具即可直接打开：

1. 启动后端：`uvicorn main:app --reload`
2. 打开 `frontend/index.html`，或使用静态文件服务器：

~~~bash
cd frontend && python -m http.server 3000
~~~

如需修改后端地址，编辑 `frontend/js/config.js` 中的 `API_BASE_URL`。  
详细说明见 [frontend/README.md](frontend/README.md)。



## 💡参考资料

- [FastAPI 文档](https://fastapi.tiangolo.com/)
- [OpenAI Python SDK](https://pypi.org/project/openai/)
- [通义千问 Qwen (DashScope) 兼容模式]()



## 作者

- Author：SuMingyuan

本项目为个人学习项目，仅用于技术交流。

