# AI Chat Frontend

A clean, responsive web frontend for the FastAPI-based intelligent conversational AI backend.  
Built with **vanilla HTML, CSS, and JavaScript** — no build tools required.

---

## ✨ Features

- 💬 Real-time chat interface with distinct user / AI message bubbles
- 🌙 Light & dark mode (auto-detects system preference, user-toggleable)
- 💾 Conversation history persisted in `localStorage`
- ⏳ Loading animation while waiting for the AI response
- ⚠️ User-friendly error messages (timeout, network errors, server errors)
- 📱 Fully responsive — works on desktop and mobile
- ♿ Accessible markup (`aria-live`, `role="log"`, keyboard navigation)
- ⌨️ Send with **Enter**, new line with **Shift+Enter**

---

## 📁 File Structure

```
frontend/
├── index.html          # Main chat interface
├── css/
│   └── style.css       # Responsive styling (light + dark theme)
├── js/
│   ├── config.js       # API endpoint configuration  ← edit this first
│   └── app.js          # Chat logic, API calls, rendering
└── README.md           # This file
```

---

## 🚀 Quick Start

### 1. Start the backend

```bash
# From the repository root
pip install -r requirements.txt
DASHSCOPE_API_KEY=your_key uvicorn main:app --reload
```

The backend listens on `http://localhost:8000` by default.

### 2. Open the frontend

You can open `index.html` directly in a browser **or** serve it with any static file server:

```bash
# Python (simplest)
cd frontend
python -m http.server 3000
# Then visit http://localhost:3000

# Node.js (npx)
cd frontend
npx serve .
```

---

## ⚙️ Configuration

Edit **`js/config.js`** to point to your backend:

```js
const CONFIG = {
  API_BASE_URL: "http://localhost:8000",   // ← change this
  CHAT_ENDPOINT: "/chat",
  APP_TITLE: "AI Chat",
};
```

| Variable        | Default                    | Description                             |
|-----------------|----------------------------|-----------------------------------------|
| `API_BASE_URL`  | `http://localhost:8000`    | Base URL of your FastAPI backend        |
| `CHAT_ENDPOINT` | `/chat`                    | Path to the chat endpoint               |
| `APP_TITLE`     | `AI Chat`                  | Title shown in the browser tab          |

---

## 🌐 Deployment

### Frontend

Because the frontend is entirely static, you can host it anywhere:

| Platform              | Command / Steps |
|-----------------------|----------------|
| **GitHub Pages**      | Push `frontend/` to `gh-pages` branch or configure Pages source |
| **Netlify / Vercel**  | Drag-and-drop the `frontend/` folder in the dashboard |
| **Nginx**             | Copy `frontend/` to your web root |
| **Any static host**   | Upload the three files/folders |

### Backend (with CORS enabled)

The backend `main.py` already includes CORS middleware.  
By default it accepts requests from any origin (`*`), which is fine for local development.  
In production, restrict it to your frontend domain via the `ALLOWED_ORIGINS` environment variable:

```bash
ALLOWED_ORIGINS=https://chat.example.com uvicorn main:app
```

---

## 🗂️ Conversation History

- Conversation history is saved automatically to the browser's `localStorage` under the key `ai_chat_history`.
- Click the 🗑️ **trash icon** in the header to clear the conversation.
- Clearing only removes local history; the backend holds no state.

---

## 🛠 Browser Support

Works in all modern browsers (Chrome, Firefox, Safari, Edge).  
Requires JavaScript to be enabled.
