import { NextResponse } from "next/server";

interface ScanCheck {
  label: string;
  category: "Security" | "Performance" | "SEO";
  passed: boolean;
  detail: string;
}

export async function POST(req: Request) {
  let rawUrl = "";
  try {
    const body = (await req.json()) as { url?: string };
    rawUrl = (body.url ?? "").trim();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  if (!rawUrl) {
    return NextResponse.json(
      { error: "Please enter a website URL to scan." },
      { status: 400 }
    );
  }
  if (!rawUrl.startsWith("http://") && !rawUrl.startsWith("https://")) {
    rawUrl = `https://${rawUrl}`;
  }

  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return NextResponse.json({ error: "Invalid website URL." }, { status: 400 });
  }

  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    return NextResponse.json(
      { error: "Only http and https URLs can be scanned." },
      { status: 400 }
    );
  }

  const start = Date.now();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);

  try {
    const res = await fetch(parsed.toString(), {
      method: "GET",
      redirect: "follow",
      signal: controller.signal,
      headers: { "User-Agent": "0906-Business-Scanner/1.0" },
    });
    const latencyMs = Date.now() - start;
    const html = await res.text();
    const h = res.headers;

    const checks: ScanCheck[] = [
      {
        label: "HTTPS Encryption",
        category: "Security",
        passed: parsed.protocol === "https:",
        detail:
          parsed.protocol === "https:"
            ? "Site serves traffic over encrypted HTTPS."
            : "Site is not using HTTPS. Customers may see browser warnings.",
      },
      {
        label: "HSTS Security Header",
        category: "Security",
        passed: h.has("strict-transport-security"),
        detail: h.has("strict-transport-security")
          ? "Strict-Transport-Security header is enabled."
          : "Missing HSTS header to enforce HTTPS connections.",
      },
      {
        label: "Clickjacking Protection",
        category: "Security",
        passed:
          h.has("x-frame-options") ||
          (h.get("content-security-policy") || "").includes("frame-ancestors"),
        detail:
          h.has("x-frame-options") ||
          (h.get("content-security-policy") || "").includes("frame-ancestors")
            ? "Frame embedding protections are configured."
            : "Missing X-Frame-Options or CSP frame-ancestors header.",
      },
      {
        label: "MIME-Sniffing Protection",
        category: "Security",
        passed: h.get("x-content-type-options")?.toLowerCase() === "nosniff",
        detail:
          h.get("x-content-type-options")?.toLowerCase() === "nosniff"
            ? "X-Content-Type-Options: nosniff is active."
            : "Missing X-Content-Type-Options: nosniff header.",
      },
      {
        label: "Fast Server Response",
        category: "Performance",
        passed: latencyMs < 1500,
        detail: `Responded in ${latencyMs} ms (HTTP ${res.status}).`,
      },
      {
        label: "Page Title Tag",
        category: "SEO",
        passed: /<title[^>]*>.+<\/title>/i.test(html),
        detail: /<title[^>]*>.+<\/title>/i.test(html)
          ? "Page has a descriptive <title> tag for search engines."
          : "Missing <title> tag — hurts Google search ranking.",
      },
      {
        label: "Meta Description",
        category: "SEO",
        passed: /<meta[^>]+name=["']description["']/i.test(html),
        detail: /<meta[^>]+name=["']description["']/i.test(html)
          ? "Meta description found for search previews."
          : "Missing meta description — reduces click-through rate on Google.",
      },
      {
        label: "Mobile Viewport Tag",
        category: "SEO",
        passed: /<meta[^>]+name=["']viewport["']/i.test(html),
        detail: /<meta[^>]+name=["']viewport["']/i.test(html)
          ? "Mobile viewport is configured for phones and tablets."
          : "Missing viewport meta tag — mobile layout may break.",
      },
    ];

    const passedCount = checks.filter((c) => c.passed).length;
    const score = Math.round((passedCount / checks.length) * 100);
    const recommendations = checks
      .filter((c) => !c.passed)
      .map((c) => `${c.category}: Fix ${c.label} — ${c.detail}`);

    return NextResponse.json(
      {
        url: parsed.toString(),
        status_code: res.status,
        latency_ms: latencyMs,
        score,
        passed_count: passedCount,
        total_checks: checks.length,
        checks,
        recommendations,
        scanned_at: new Date().toISOString(),
      },
      { status: 200 }
    );
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? `Could not scan website: ${err.message}`
            : "Could not reach website.",
      },
      { status: 502 }
    );
  } finally {
    clearTimeout(timer);
  }
}
