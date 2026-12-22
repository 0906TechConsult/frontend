import { NextResponse } from "next/server";
import { bffErrorResponse } from "@/lib/api/bff";
import {
  generateLocalConciergeReply,
  type ChatThreadDetail,
} from "@/lib/api/chat";
import { backendFetch } from "@/lib/api/client";
import { forwardClientHeaders, verifySameOrigin } from "@/lib/api/security";

export async function POST(request: Request) {
  const csrfErr = verifySameOrigin(request);
  if (csrfErr) return csrfErr;

  try {
    const body = (await request.json()) as {
      visitorToken?: string;
      body?: string;
    };

    const visitorToken = (body.visitorToken ?? "").trim();
    const messageBody = (body.body ?? "").trim();
    if (!visitorToken || !messageBody) {
      return NextResponse.json(
        { ok: false, error: "Message cannot be empty." },
        { status: 422 }
      );
    }

    if (visitorToken.startsWith("local_")) {
      const now = new Date().toISOString();
      const auto = generateLocalConciergeReply(messageBody);
      return NextResponse.json({
        ok: true,
        degraded: true,
        localReply: {
          id: `msg_${crypto.randomUUID()}`,
          conversation_id: visitorToken,
          sender_type: "bot" as const,
          sender_name: "0906 Concierge",
          body: auto.body,
          metadata: { suggest_escalation: auto.suggestEscalation },
          created_at: now,
        },
      });
    }

    const data = await backendFetch<ChatThreadDetail>("/api/v1/chat/messages", {
      method: "POST",
      headers: forwardClientHeaders(request),
      body: JSON.stringify({
        visitor_token: visitorToken,
        body: messageBody,
      }),
    });

    return NextResponse.json({ ok: true, thread: data });
  } catch (err) {
    if (
      err instanceof TypeError ||
      (err instanceof Error &&
        /fetch failed|ECONNREFUSED|ENOTFOUND|network/i.test(err.message))
    ) {
      const auto = generateLocalConciergeReply("");
      return NextResponse.json({
        ok: true,
        degraded: true,
        localReply: {
          id: `msg_${crypto.randomUUID()}`,
          conversation_id: "local",
          sender_type: "bot" as const,
          sender_name: "0906 Concierge",
          body: auto.body,
          metadata: { suggest_escalation: true },
          created_at: new Date().toISOString(),
        },
      });
    }
    return bffErrorResponse(err);
  }
}
