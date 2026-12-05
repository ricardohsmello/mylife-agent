import { invokeStream } from "@/lib/agentengine";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Proxy: browser -> this route -> Agent Engine (/invokeStream).
// The service account secret never reaches the browser; the SSE stream is passed through as-is.
export async function POST(req: Request) {
  const { message, sessionId } = (await req.json()) as {
    message?: string;
    sessionId?: string;
  };

  if (!message?.trim() || !sessionId || !/^[A-Za-z0-9_-]{1,128}$/.test(sessionId)) {
    return Response.json({ error: "message and a valid sessionId are required" }, { status: 400 });
  }

  try {
    const upstream = await invokeStream(message, sessionId);
    if (!upstream.ok || !upstream.body) {
      return Response.json(
        { error: `Agent Engine error ${upstream.status}: ${await upstream.text()}` },
        { status: 502 },
      );
    }
    return new Response(upstream.body, {
      headers: {
        "Content-Type": "text/event-stream; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
      },
    });
  } catch (e) {
    return Response.json({ error: e instanceof Error ? e.message : "Unknown error" }, { status: 500 });
  }
}
