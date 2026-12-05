"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

type Msg = { role: "user" | "agent"; text: string; error?: boolean };

// Frame sent by Agent Engine's invokeStream: chunk_type = metadata | progress | text | done | error (| subagent_*)
type Chunk = { chunk_type: string; content?: unknown; metadata?: unknown };

const SUGGESTIONS = [
  "O que eu tenho pendente?",
  "Criar uma tarefa",
  "O que você lembra sobre mim?",
];

function newSessionId() {
  return "web-" + crypto.randomUUID();
}

type Conversation = { id: string; title: string; lastActivity: string; turns: number };

function dayGroup(iso: string): string {
  const d = new Date(iso);
  const startOfDay = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const diff = Math.round((startOfDay(new Date()) - startOfDay(d)) / 86_400_000);
  if (diff <= 0) return "Hoje";
  if (diff === 1) return "Ontem";
  if (diff <= 7) return "Últimos 7 dias";
  return "Anteriores";
}

function asText(v: unknown): string {
  return typeof v === "string" ? v : v == null ? "" : JSON.stringify(v);
}

export default function ChatPage() {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [sessionId, setSessionId] = useState("");
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [historyError, setHistoryError] = useState("");
  const [loadingConv, setLoadingConv] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  async function refreshConversations() {
    try {
      const res = await fetch("/api/sessions", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? `HTTP ${res.status}`);
      setConversations(data.conversations);
      setHistoryError("");
    } catch (e) {
      setHistoryError(e instanceof Error ? e.message : "Erro ao carregar o histórico");
    }
  }

  async function openConversation(id: string) {
    if (busy || loadingConv || id === sessionId) {
      setSidebarOpen(false);
      return;
    }
    setLoadingConv(true);
    setSidebarOpen(false);
    try {
      const res = await fetch(`/api/sessions/${encodeURIComponent(id)}`, { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? `HTTP ${res.status}`);
      localStorage.setItem("mylife-session", id);
      setSessionId(id);
      setMessages(data.messages);
      setStatus("");
    } catch (e) {
      setHistoryError(e instanceof Error ? e.message : "Erro ao abrir a conversa");
    } finally {
      setLoadingConv(false);
    }
  }

  // Persist the session so the agent keeps the conversation thread across reloads;
  // restore its messages from the Agent Engine history.
  useEffect(() => {
    const saved = localStorage.getItem("mylife-session");
    const id = saved ?? newSessionId();
    localStorage.setItem("mylife-session", id);
    setSessionId(id);
    refreshConversations();
    if (saved) {
      fetch(`/api/sessions/${encodeURIComponent(id)}`, { cache: "no-store" })
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => d?.messages?.length && setMessages(d.messages))
        .catch(() => {});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, status]);

  // Auto-grow the textarea up to a max height.
  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 160) + "px";
  }, [input]);

  function newChat() {
    const id = newSessionId();
    localStorage.setItem("mylife-session", id);
    setSessionId(id);
    setMessages([]);
    setStatus("");
    setSidebarOpen(false);
    inputRef.current?.focus();
  }

  function patchLast(fn: (m: Msg) => Msg) {
    setMessages((prev) => prev.map((m, i) => (i === prev.length - 1 ? fn(m) : m)));
  }

  function handleChunk(c: Chunk) {
    switch (c.chunk_type) {
      case "text": {
        // `text` chunks are incremental deltas.
        const t = asText(c.content);
        patchLast((m) => ({ ...m, text: m.text + t }));
        setStatus("");
        break;
      }
      case "progress": {
        const md = (c.metadata ?? {}) as { phase?: string; tool_name?: string };
        if (md.phase === "tool_start") {
          setStatus(md.tool_name && md.tool_name !== "invoke_llm" ? `Usando ${md.tool_name}…` : "Pensando…");
        } else if (md.phase === "tool_end") {
          setStatus("");
        }
        break;
      }
      case "error":
        patchLast((m) => ({ ...m, text: m.text || asText(c.content) || "Erro do agente.", error: true }));
        break;
      case "done":
        // Final frame carries the full answer; use it if no deltas were streamed.
        patchLast((m) => ({ ...m, text: m.text || asText(c.content) }));
        setStatus("");
        break;
    }
  }

  async function send(text?: string) {
    const message = (text ?? input).trim();
    if (!message || busy || !sessionId) return;
    setInput("");
    setBusy(true);
    setMessages((p) => [...p, { role: "user", text: message }, { role: "agent", text: "" }]);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, sessionId }),
      });
      if (!res.ok || !res.body) {
        const err = await res.json().catch(() => ({ error: `HTTP ${res.status}` }));
        throw new Error(err.error ?? `HTTP ${res.status}`);
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const frames = buffer.split("\n\n");
        buffer = frames.pop() ?? "";
        for (const frame of frames) {
          const data = frame
            .split("\n")
            .filter((l) => l.startsWith("data:"))
            .map((l) => l.slice(5).trim())
            .join("");
          if (!data) continue;
          try {
            handleChunk(JSON.parse(data) as Chunk);
          } catch {
            /* ignore malformed frame */
          }
        }
      }
    } catch (e) {
      patchLast((m) => ({ ...m, text: e instanceof Error ? e.message : "Falha ao falar com o agente.", error: true }));
    } finally {
      setBusy(false);
      setStatus("");
      inputRef.current?.focus();
      refreshConversations();
    }
  }

  const last = messages[messages.length - 1];
  const waiting = busy && last?.role === "agent" && !last.text;

  const groups: { label: string; items: Conversation[] }[] = [];
  for (const c of conversations) {
    const label = dayGroup(c.lastActivity);
    const g = groups.find((x) => x.label === label);
    if (g) g.items.push(c);
    else groups.push({ label, items: [c] });
  }

  return (
    <div className="chat-shell">
      {sidebarOpen && <div className="scrim" onClick={() => setSidebarOpen(false)} />}
      <aside className={sidebarOpen ? "sidebar open" : "sidebar"}>
        <div className="sidebar-top">
          <Link href="/" className="sidebar-home">← Início</Link>
          <button className="new-chat" onClick={newChat} disabled={busy}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 5v14M5 12h14" />
            </svg>
            Nova conversa
          </button>
        </div>
        <nav className="history" aria-label="Histórico de conversas">
          {historyError && <p className="history-note error">{historyError}</p>}
          {!historyError && conversations.length === 0 && <p className="history-note">Nenhuma conversa ainda.</p>}
          {groups.map((g) => (
            <div key={g.label} className="history-group">
              <h4>{g.label}</h4>
              {g.items.map((c) => (
                <button
                  key={c.id}
                  className={c.id === sessionId ? "history-item active" : "history-item"}
                  onClick={() => openConversation(c.id)}
                  title={c.title}
                >
                  {c.title}
                </button>
              ))}
            </div>
          ))}
        </nav>
      </aside>

    <div className="chat">
      <header className="chat-header">
        <button className="chat-menu" onClick={() => setSidebarOpen(true)} aria-label="Abrir histórico">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
        <div className="avatar">M</div>
        <div className="chat-title">
          <strong>MyLife Agent</strong>
          <span>
            <i className={busy ? "dot busy" : "dot"} />
            {busy ? status || "Respondendo…" : "Online"}
          </span>
        </div>
      </header>

      <section className="chat-scroll">
        <div className="chat-inner">
          {loadingConv && <p className="history-note">Carregando conversa…</p>}
          {messages.length === 0 && !loadingConv && (
            <div className="welcome">
              <div className="avatar big">M</div>
              <h2>Como posso ajudar hoje?</h2>
              <p>Conte algo, peça uma tarefa ou pergunte o que eu lembro.</p>
              <div className="chips">
                {SUGGESTIONS.map((s) => (
                  <button key={s} className="chip" onClick={() => send(s)} disabled={!sessionId}>
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((m, i) => (
            <div key={i} className={`row ${m.role}`}>
              {m.role === "agent" && <div className="avatar">M</div>}
              <div className={`bubble ${m.role}${m.error ? " error" : ""}`}>
                {m.role === "user" ? (
                  m.text
                ) : m.text ? (
                  <div className="md">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>{m.text}</ReactMarkdown>
                  </div>
                ) : waiting && i === messages.length - 1 ? (
                  <span className="typing" aria-label="Digitando">
                    <i /><i /><i />
                  </span>
                ) : null}
              </div>
            </div>
          ))}
          <div ref={bottomRef} />
        </div>
      </section>

      <footer className="chat-footer">
        <form
          className="composer"
          onSubmit={(e) => {
            e.preventDefault();
            send();
          }}
        >
          <textarea
            ref={inputRef}
            rows={1}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                send();
              }
            }}
            placeholder="Escreva uma mensagem…"
            autoFocus
          />
          <button type="submit" className="send" disabled={busy || !input.trim()} aria-label="Enviar">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 19V5M5 12l7-7 7 7" />
            </svg>
          </button>
        </form>
        <p className="disclaimer">Enter envia · Shift+Enter quebra a linha · O agente pode cometer erros.</p>
      </footer>
    </div>
    </div>
  );
}
