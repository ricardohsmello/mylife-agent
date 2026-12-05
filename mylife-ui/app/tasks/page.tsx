"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

type Task = {
  id: string;
  title: string;
  description: string;
  status: "open" | "done";
  createdAt?: string;
  completedAt?: string;
};

export default function TasksPage() {
  const [filter, setFilter] = useState<"open" | "done">("open");
  const [tasks, setTasks] = useState<Task[] | null>(null);
  const [error, setError] = useState("");
  const [pending, setPending] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError("");
    try {
      const res = await fetch(`/api/tasks?status=${filter}`, { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? `HTTP ${res.status}`);
      setTasks(data.tasks);
    } catch (e) {
      setTasks([]);
      setError(e instanceof Error ? e.message : "Erro ao carregar tarefas");
    }
  }, [filter]);

  useEffect(() => {
    setTasks(null);
    load();
  }, [load]);

  async function complete(id: string) {
    setPending(id);
    try {
      const res = await fetch(`/api/tasks/${id}/complete`, { method: "POST" });
      if (!res.ok) throw new Error((await res.json()).error ?? `HTTP ${res.status}`);
      setTasks((prev) => prev?.filter((t) => t.id !== id) ?? null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erro ao finalizar a tarefa");
    } finally {
      setPending(null);
    }
  }

  return (
    <main className="page">
      <header className="page-header row">
        <div>
          <Link href="/" className="back">← Início</Link>
          <h1>Tarefas</h1>
        </div>
        <div className="tabs">
          <button className={filter === "open" ? "tab active" : "tab"} onClick={() => setFilter("open")}>
            Abertas
          </button>
          <button className={filter === "done" ? "tab active" : "tab"} onClick={() => setFilter("done")}>
            Finalizadas
          </button>
        </div>
      </header>

      {error && <p className="notice error">{error}</p>}
      {tasks === null && <p className="notice">Carregando…</p>}
      {tasks?.length === 0 && !error && (
        <p className="notice">{filter === "open" ? "Nenhuma tarefa aberta 🎉" : "Nenhuma tarefa finalizada ainda."}</p>
      )}

      <ul className="task-list">
        {tasks?.map((t) => (
          <li key={t.id} className="task">
            <div className="task-body">
              <h3>{t.title}</h3>
              {t.description && <p>{t.description}</p>}
              <small>
                {t.status === "done" && t.completedAt
                  ? `Finalizada em ${new Date(t.completedAt).toLocaleString("pt-BR")}`
                  : t.createdAt
                    ? `Criada em ${new Date(t.createdAt).toLocaleString("pt-BR")}`
                    : ""}
              </small>
            </div>
            {t.status === "open" && (
              <button onClick={() => complete(t.id)} disabled={pending === t.id}>
                {pending === t.id ? "…" : "Finalizar"}
              </button>
            )}
          </li>
        ))}
      </ul>
    </main>
  );
}
