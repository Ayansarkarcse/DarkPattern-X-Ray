import { aiConfigured } from "@/lib/scanner/ai";
import { runEval, type EvalResult } from "@/lib/eval/run";
import { loadDoc, saveDoc } from "@/lib/store";

export const maxDuration = 600;

/** Running the test costs browser time (and Gemini quota with ?ai=1), so outside development it needs XRAY_ADMIN_TOKEN. */
function allowed(request: Request) {
  const token = process.env.XRAY_ADMIN_TOKEN;
  if (token) return request.headers.get("authorization") === `Bearer ${token}`;
  return process.env.NODE_ENV !== "production";
}

/** Behind a proxy (Railway, Docker hosts), request.url carries the server's internal address,
 * which the test's browser can't open; the public address comes in the forwarded headers. */
function publicOrigin(request: Request) {
  const own = new URL(request.url);
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  const proto = request.headers.get("x-forwarded-proto")?.split(",")[0].trim() ?? own.protocol.replace(":", "");
  return host ? `${proto}://${host}` : own.origin;
}

export async function GET() {
  const [rules, ai] = await Promise.all([loadDoc<EvalResult>("eval-rules"), loadDoc<EvalResult>("eval-ai")]);
  return Response.json({ rules, ai });
}

export async function POST(request: Request) {
  if (!allowed(request)) return Response.json({ error: "Set XRAY_ADMIN_TOKEN and send it as a Bearer token to run the accuracy test." }, { status: 403 });
  const mode = new URL(request.url).searchParams.get("ai") === "1" ? "ai" : "rules";
  if (mode === "ai" && !aiConfigured()) return Response.json({ error: "Add GEMINI_API_KEY to run the test with Gemini." }, { status: 400 });
  const result = await runEval(publicOrigin(request), mode);
  await saveDoc(`eval-${mode}`, result);
  return Response.json(result);
}
