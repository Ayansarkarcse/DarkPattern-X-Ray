import { runScan } from "@/lib/scanner/agent";
import { checkTarget } from "@/lib/scanner/url-guard";
import { newScanId, saveScan } from "@/lib/store";
import type { AgentAction, Finding, ScanEvent, StepSnapshot } from "@/lib/types";

// One scan drives a real browser for up to a few minutes.
export const maxDuration = 300;

let active = 0;
const MAX_CONCURRENT = Number(process.env.XRAY_MAX_CONCURRENT || 3);

export async function POST(request: Request) {
  let body: { url?: unknown; ai?: unknown; mode?: unknown; query?: unknown };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Send JSON like {"url": "example.com"}.' }, { status: 400 });
  }
  if (typeof body.url !== "string" || !body.url.trim()) {
    return Response.json({ error: "Enter a web address to scan." }, { status: 400 });
  }

  const ownHost = request.headers.get("host");
  let target: URL;
  try {
    target = await checkTarget(body.url, ownHost);
  } catch (e) {
    return Response.json({ error: (e as Error).message }, { status: 400 });
  }

  if (active >= MAX_CONCURRENT) {
    return Response.json({ error: "The scanner is busy with other sites. Try again in a minute." }, { status: 429 });
  }
  active++;

  const encoder = new TextEncoder();
  const abort = new AbortController();
  const steps: StepSnapshot[] = [];
  const findings: Finding[] = [];
  const actions: AgentAction[] = [];

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (event: ScanEvent) => controller.enqueue(encoder.encode(JSON.stringify(event) + "\n"));
      try {
        for await (const event of runScan(target.toString(), abort.signal, {
          ai: body.ai !== false,
          mode: body.mode === "cancel" || body.mode === "membership" ? body.mode : "checkout",
          query: typeof body.query === "string" ? body.query.replace(/[^\p{L}\p{N} .,'&-]/gu, "").slice(0, 40) : undefined,
        })) {
          if (event.type === "step") steps.push(event.step);
          else if (event.type === "finding") findings.push(event.finding);
          else if (event.type === "action") actions.push({ stepIndex: event.stepIndex, description: event.description, kind: event.kind, box: event.box });
          else if (event.type === "price" && steps[event.stepIndex]) steps[event.stepIndex].price = event.price;
          else if (event.type === "fair" && steps[event.stepIndex]) steps[event.stepIndex].fairScreenshot = event.screenshot;
          else if (event.type === "done") {
            const id = newScanId();
            try {
              await saveScan({
                id,
                url: target.toString(),
                host: target.host.replace(/^www\./, ""),
                createdAt: new Date().toISOString(),
                demo: target.host === ownHost,
                report: { ...event.report, id },
                steps,
                findings,
                actions,
              });
              event.report.id = id;
            } catch (e) {
              console.error("[xray] couldn't save scan:", e);
            }
          }
          send(event);
        }
      } finally {
        active--;
        controller.close();
      }
    },
    cancel() {
      abort.abort();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Accel-Buffering": "no",
    },
  });
}
