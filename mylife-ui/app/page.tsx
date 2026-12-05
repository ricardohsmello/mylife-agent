"use client";

import { useEffect, useRef, useState } from "react";

type Msg = { role: "user" | "agent"; text: string; error?: boolean };

// Frame sent by Agent Engine's invokeStream: chunk_type = metadata | progress | text | done | error (| subagent_*)
type Chunk = { chunk_type: string; content?: unknown; metadata?: unknown };

function newSessionId() {
  return "web-" + crypto.randomUUID();
}

function asText(v: unknown): string {
  return typeof v === "string" ? v : v == null ? "" : JSON.stringify(v);
}

export default function Home() {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [sessionId, setSessionId] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  // Persist the session so the agent keeps the conversation thread across reloads.
  useEffect(() => {
    const saved = localStorage.getItem("mylife-session");
    const id = saved ?? newSessionId();
    localStorage.setItem("mylife-session", id);
    setSessionId(id);
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, status]);

  function newChat() {
    const id = newSessionId();
    localStorage.setItem("mylife-session", id);
    setSessionId(id);
    setMessages([]);
    setStatus("");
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
          setStatus(md.tool_name && md.tool_name !== "invoke_llm" ? `usando ${md.tool_name}…` : "pensando…");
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

  async function send() {
    const message = input.trim();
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
    }
  }

  return (
    <main className="app">
      <header className="header">
        <div>
          <h1>MyLife Agent</h1>
          <p>Less to remember. More time to live.</p>
        </div>
        <button className="ghost" onClick={newChat} disabled={busy}>
          Nova conversa
        </button>
      </header>

      <section className="messages">
        {messages.length === 0 && <p className="empty">Conte algo, peça uma tarefa ou pergunte o que o agente lembra.</p>}
        {messages.map((m, i) => (
          <div key={i} className={`bubble ${m.role}${m.error ? " error" : ""}`}>
            {m.text || (busy && i === messages.length - 1 ? "…" : "")}
          </div>
        ))}
        {status && <div className="status">{status}</div>}
        <div ref={bottomRef} />
      </section>

      <form
        className="composer"
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Escreva uma mensagem…"
          autoFocus
        />
        <button type="submit" disabled={busy || !input.trim()}>
          Enviar
        </button>
      </form>
    </main>
  );
}
