import { NextResponse } from "next/server";

const FALLBACK_USD_TO_NGN = 1600;

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const from = (searchParams.get("from") || "USD").toUpperCase();
  const to = (searchParams.get("to") || "NGN").toUpperCase();
  const rawAmount = Number(searchParams.get("amount") || "1");
  const amount =
    Number.isFinite(rawAmount) && rawAmount >= 0 ? rawAmount : 1;

  let usdToNgn = FALLBACK_USD_TO_NGN;
  let source: "live" | "fallback" = "fallback";
  let updatedAt = new Date().toISOString();

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4000);
    const res = await fetch("https://open.er-api.com/v6/latest/USD", {
      signal: controller.signal,
      next: { revalidate: 1800 },
    });
    clearTimeout(timer);
    if (res.ok) {
      const json = (await res.json()) as {
        rates?: Record<string, number>;
        time_last_update_utc?: string;
      };
      const rate = json.rates?.NGN;
      if (typeof rate === "number" && rate > 100) {
        usdToNgn = rate;
        source = "live";
        if (json.time_last_update_utc) {
          updatedAt = json.time_last_update_utc;
        }
      }
    }
  } catch {
    // Fallback rate used with explicit source flag
  }

  let rate = 1;
  if (from === "USD" && to === "NGN") {
    rate = usdToNgn;
  } else if (from === "NGN" && to === "USD") {
    rate = 1 / usdToNgn;
  }

  return NextResponse.json(
    {
      from,
      to,
      amount,
      rate,
      converted: Number((amount * rate).toFixed(2)),
      source,
      updated_at: updatedAt,
    },
    { status: 200 }
  );
}
