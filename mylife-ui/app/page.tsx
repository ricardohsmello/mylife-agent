import Link from "next/link";
import { countOpenTasks } from "@/lib/tasks";

export const dynamic = "force-dynamic";

export default async function Home() {
  let open: number | null = null;
  let error = "";
  try {
    open = await countOpenTasks();
  } catch (e) {
    error = e instanceof Error ? e.message : "Erro ao ler as tarefas";
  }

  return (
    <main className="page">
      <header className="page-header">
        <h1>MyLife Agent</h1>
        <p>Less to remember. More time to live.</p>
      </header>

      <div className="cards">
        <Link href="/tasks" className="card">
          <span className="card-label">Tarefas abertas</span>
          <span className="card-number">{open ?? "–"}</span>
          <span className="card-hint">{error ? "Não foi possível carregar" : "Ver e finalizar →"}</span>
        </Link>

        <Link href="/chat" className="card">
          <span className="card-label">Agente</span>
          <span className="card-number">💬</span>
          <span className="card-hint">Conversar com o agente →</span>
        </Link>
      </div>

      {error && <p className="notice error">{error}</p>}
    </main>
  );
}
