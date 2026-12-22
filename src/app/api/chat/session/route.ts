import { NextResponse } from "next/server";
import { bffErrorResponse } from "@/lib/api/bff";
import { backendFetch } from "@/lib/api/client";
import type { ChatThreadDetail } from "@/lib/api/chat";
import { forwardClientHeaders, verifySameOrigin } from "@/lib/api/security";

export async function POST(request: Request) {
  const csrfErr = verifySameOrigin(request);
  if (csrfErr) return csrfErr;

  try {
    const body = (await request.json().catch(() => ({}))) as {
      visitorToken?: string;
      topic?: string;
    };

    const data = await backendFetch<ChatThreadDetail>("/api/v1/chat/sessions", {
      method: "POST",
      headers: forwardClientHeaders(request),
      body: JSON.stringify({
        visitor_token: body.visitorToken ?? "",
        topic: body.topic ?? "",
      }),
    });

    return NextResponse.json({ ok: true, thread: data });
  } catch (err) {
    if (
      err instanceof TypeError ||
      (err instanceof Error &&
        /fetch failed|ECONNREFUSED|ENOTFOUND|network/i.test(err.message))
    ) {
      const now = new Date().toISOString();
      const token = `local_${crypto.randomUUID().replace(/-/g, "")}`;
      return NextResponse.json({
        ok: true,
        degraded: true,
        thread: {
          conversation: {
            id: token,
            visitor_token: token,
            channel: "web",
            visitor_name: "",
            visitor_email: "",
            visitor_phone: "",
            company_name: "",
            topic: "",
            status: "bot",
            last_message_at: now,
            created_at: now,
            updated_at: now,
          },
          messages: [
            {
              id: `msg_${crypto.randomUUID()}`,
              conversation_id: token,
              sender_type: "bot",
              sender_name: "0906 Concierge",
              body: "Welcome to 0906 Technologies. Ask about websites, portals, standalone mobile apps, workflow automation, or connect with our live team directly.",
              created_at: now,
            },
          ],
        } satisfies ChatThreadDetail,
      });
    }
    return bffErrorResponse(err);
  }
}
