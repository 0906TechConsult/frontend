import { getBackendBaseUrl } from "@/lib/api/client";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const token = (searchParams.get("token") ?? "").trim();
  if (!token || token.startsWith("local_")) {
    return new Response(": noop\n\n", {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
      },
    });
  }

  const target = `${getBackendBaseUrl()}/api/v1/chat/stream?token=${encodeURIComponent(token)}`;
  const upstream = await fetch(target, {
    headers: { Accept: "text/event-stream" },
    cache: "no-store",
  });

  if (!upstream.ok || !upstream.body) {
    return new Response("event: error\ndata: {}\n\n", {
      status: upstream.status || 502,
      headers: { "Content-Type": "text/event-stream" },
    });
  }

  return new Response(upstream.body, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}
