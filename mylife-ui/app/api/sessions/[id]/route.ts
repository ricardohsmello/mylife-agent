import { getConversationMessages } from "@/lib/agentengine";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[A-Za-z0-9_-]{1,128}$/.test(id)) {
    return Response.json({ error: "invalid session id" }, { status: 400 });
  }
  try {
    return Response.json({ messages: await getConversationMessages(id) });
  } catch (e) {
    return Response.json({ error: e instanceof Error ? e.message : "Unknown error" }, { status: 502 });
  }
}
