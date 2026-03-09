/**
 * AI Chat Frontend – Application Logic
 *
 * Responsibilities:
 *  - Manages in-memory conversation history and syncs to localStorage
 *  - Sends messages to the FastAPI /chat endpoint
 *  - Renders user & AI messages with timestamps
 *  - Handles loading state, error feedback, and dark-mode toggle
 */

"use strict";

/* ── Constants ─────────────────────────────────────────────── */
const STORAGE_KEY = "ai_chat_history";
const MAX_INPUT_CHARS = 2000;
const CHAR_WARNING_THRESHOLD = 0.85;

/* ── DOM References ─────────────────────────────────────────── */
const chatArea       = document.getElementById("chat-area");
const messageInput   = document.getElementById("message-input");
const sendBtn        = document.getElementById("send-btn");
const clearBtn       = document.getElementById("clear-btn");
const themeToggleBtn = document.getElementById("theme-toggle-btn");
const emptyState     = document.getElementById("empty-state");
const charCount      = document.getElementById("char-count");
const toast          = document.getElementById("toast");
const statusDot      = document.getElementById("status-dot");

/* ── State ──────────────────────────────────────────────────── */
let messages = [];   // [{role, content}]
let isLoading = false;

/* ── Initialization ─────────────────────────────────────────── */
function init() {
  loadHistory();
  applyTheme(getSavedTheme());
  renderAll();
  autoResizeInput();
  messageInput.focus();
}

/* ── Local Storage ──────────────────────────────────────────── */
function loadHistory() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      messages = JSON.parse(raw);
    }
  } catch (err) {
    console.warn("Failed to load conversation history from localStorage:", err);
    messages = [];
  }
}

function saveHistory() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
  } catch (err) {
    // Notify the user if history cannot be persisted (e.g. quota exceeded or storage disabled)
    console.warn("Failed to save conversation history:", err);
    showToast("Warning: conversation history could not be saved.");
  }
}

function clearHistory() {
  messages = [];
  localStorage.removeItem(STORAGE_KEY);
}

/* ── Theme ──────────────────────────────────────────────────── */
function getSavedTheme() {
  return localStorage.getItem("theme") ||
    (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
}

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem("theme", theme);
  const icon = themeToggleBtn.querySelector(".theme-icon");
  if (icon) {
    icon.innerHTML = theme === "dark" ? sunIcon() : moonIcon();
  }
}

function toggleTheme() {
  const current = document.documentElement.getAttribute("data-theme") || "light";
  applyTheme(current === "dark" ? "light" : "dark");
}

/* ── Rendering ──────────────────────────────────────────────── */
function renderAll() {
  // Remove all message rows and loading indicators (keep empty-state)
  const toRemove = chatArea.querySelectorAll(
    ".message-row, .loading-indicator, .error-bubble"
  );
  toRemove.forEach((el) => el.remove());

  if (messages.length === 0) {
    emptyState.style.display = "flex";
    return;
  }
  emptyState.style.display = "none";

  messages.forEach((msg) => appendMessageToDOM(msg.role, msg.content));
  scrollToBottom();
}

function appendMessageToDOM(role, content) {
  emptyState.style.display = "none";

  const row = document.createElement("div");
  row.className = `message-row ${role === "user" ? "user" : "ai"}`;

  const avatarEl = document.createElement("div");
  avatarEl.className = `avatar ${role === "user" ? "user-avatar" : "ai-avatar"}`;
  avatarEl.textContent = role === "user" ? "U" : "AI";

  const metaEl = document.createElement("div");
  metaEl.className = "message-meta";

  const bubble = document.createElement("div");
  bubble.className = "message-bubble";
  bubble.textContent = content;

  const time = document.createElement("span");
  time.className = "message-time";
  time.textContent = formatTime(new Date());

  metaEl.appendChild(bubble);
  metaEl.appendChild(time);

  row.appendChild(avatarEl);
  row.appendChild(metaEl);

  chatArea.appendChild(row);
}

function showLoadingIndicator() {
  const indicator = document.createElement("div");
  indicator.className = "loading-indicator";
  indicator.id = "loading-indicator";

  indicator.innerHTML = `
    <div class="avatar ai-avatar">AI</div>
    <div class="loading-dots">
      <span></span><span></span><span></span>
    </div>
    <span class="loading-text">Thinking…</span>
  `;
  chatArea.appendChild(indicator);
  scrollToBottom();
  return indicator;
}

function removeLoadingIndicator() {
  const el = document.getElementById("loading-indicator");
  if (el) el.remove();
}

function showError(text) {
  removeLoadingIndicator();

  const el = document.createElement("div");
  el.className = "error-bubble";
  el.innerHTML = `
    <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
    ${escapeHTML(text)}
  `;
  chatArea.appendChild(el);
  scrollToBottom();

  // Auto-remove after 6 seconds
  setTimeout(() => el.remove(), 6000);
}

/* ── Sending ────────────────────────────────────────────────── */
async function sendMessage() {
  const text = messageInput.value.trim();
  if (!text || isLoading) return;

  // Append user message
  messages.push({ role: "user", content: text });
  saveHistory();
  appendMessageToDOM("user", text);
  scrollToBottom();

  // Reset input
  messageInput.value = "";
  updateCharCount();
  autoResizeInput();

  setLoadingState(true);
  const loadingEl = showLoadingIndicator();

  try {
    const reply = await callChatAPI(messages);

    removeLoadingIndicator();
    messages.push({ role: "assistant", content: reply });
    saveHistory();
    appendMessageToDOM("assistant", reply);
    scrollToBottom();
  } catch (err) {
    removeLoadingIndicator();
    showError(friendlyError(err));
  } finally {
    setLoadingState(false);
    messageInput.focus();
  }
}

/* ── API Call ───────────────────────────────────────────────── */
async function callChatAPI(conversationMessages) {
  const url = `${CONFIG.API_BASE_URL}${CONFIG.CHAT_ENDPOINT}`;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 30000);

  let response;
  try {
    response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: conversationMessages }),
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timeoutId);
  }

  if (!response.ok) {
    let detail = `HTTP ${response.status}`;
    try {
      const data = await response.json();
      detail = data.detail || JSON.stringify(data);
    } catch { /* JSON parse failed – use the status code detail already set */ }
    throw new Error(detail);
  }

  const data = await response.json();
  if (typeof data.reply !== "string") {
    throw new Error("Unexpected response format from server.");
  }
  return data.reply;
}

/* ── UI State Helpers ───────────────────────────────────────── */
function setLoadingState(loading) {
  isLoading = loading;
  sendBtn.disabled = loading;
  messageInput.disabled = loading;
  statusDot.classList.toggle("offline", loading);
}

function setConnectedState(connected) {
  statusDot.classList.toggle("offline", !connected);
}

/* ── Scroll ─────────────────────────────────────────────────── */
function scrollToBottom() {
  chatArea.scrollTop = chatArea.scrollHeight;
}

/* ── Input Helpers ──────────────────────────────────────────── */
function autoResizeInput() {
  messageInput.style.height = "auto";
  messageInput.style.height = Math.min(messageInput.scrollHeight, 150) + "px";
}

function updateCharCount() {
  const len = messageInput.value.length;
  charCount.textContent = `${len} / ${MAX_INPUT_CHARS}`;
  charCount.classList.toggle("warn", len > MAX_INPUT_CHARS * CHAR_WARNING_THRESHOLD);
  sendBtn.disabled = len === 0 || len > MAX_INPUT_CHARS || isLoading;
}

/* ── Toast ──────────────────────────────────────────────────── */
function showToast(text, duration = 2500) {
  toast.textContent = text;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), duration);
}

/* ── Utilities ──────────────────────────────────────────────── */
function formatTime(date) {
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function escapeHTML(str) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function friendlyError(err) {
  if (err.name === "AbortError") {
    return "Request timed out. Please try again.";
  }
  if (!navigator.onLine) {
    return "No internet connection. Please check your network.";
  }
  if (err.message.includes("Failed to fetch") || err.message.includes("NetworkError")) {
    return `Cannot reach the server at ${CONFIG.API_BASE_URL}. Make sure the backend is running.`;
  }
  return `Error: ${err.message}`;
}

/* ── SVG Icons ──────────────────────────────────────────────── */
function moonIcon() {
  return `<svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
  </svg>`;
}

function sunIcon() {
  return `<svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <circle cx="12" cy="12" r="5"/>
    <line x1="12" y1="1" x2="12" y2="3"/>
    <line x1="12" y1="21" x2="12" y2="23"/>
    <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/>
    <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
    <line x1="1" y1="12" x2="3" y2="12"/>
    <line x1="21" y1="12" x2="23" y2="12"/>
    <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/>
    <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
  </svg>`;
}

/* ── Event Listeners ────────────────────────────────────────── */
sendBtn.addEventListener("click", sendMessage);

messageInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    sendMessage();
  }
});

messageInput.addEventListener("input", () => {
  autoResizeInput();
  updateCharCount();
});

clearBtn.addEventListener("click", () => {
  if (messages.length === 0) return;
  clearHistory();
  renderAll();
  showToast("Conversation cleared");
});

themeToggleBtn.addEventListener("click", toggleTheme);

window.addEventListener("online",  () => setConnectedState(true));
window.addEventListener("offline", () => setConnectedState(false));

/* ── Bootstrap ──────────────────────────────────────────────── */
document.addEventListener("DOMContentLoaded", init);
