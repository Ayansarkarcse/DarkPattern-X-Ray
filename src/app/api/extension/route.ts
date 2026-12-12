import { readFile } from "node:fs/promises";
import path from "node:path";
import { PROBE_SCRIPT } from "@/lib/scanner/probe";
import { EXTENSION_TERMS_SCRIPT } from "@/lib/scanner/terms";
import { zip } from "@/lib/zip";

const FILES = ["manifest.json", "popup.html", "popup.js", "lib.js", "background.js", "icon16.png", "icon48.png", "icon128.png"];

/** Packages the browser extension, pre-set to talk to this server. */
export async function GET(request: Request) {
  const dir = path.join(process.cwd(), "extension");
  const enc = new TextEncoder();
  const origin = new URL(request.url).origin;
  const proto = request.headers.get("x-forwarded-proto");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  const server = host ? `${proto ?? new URL(origin).protocol.replace(":", "")}://${host}` : origin;

  const files = await Promise.all(FILES.map(async (name) => ({ name: `darkpattern-xray/${name}`, data: new Uint8Array(await readFile(path.join(dir, name))) })));
  files.push({ name: "darkpattern-xray/probe.js", data: enc.encode(`// Generated from src/lib/scanner/probe.ts\n${PROBE_SCRIPT};\n`) });
  files.push({ name: "darkpattern-xray/terms.js", data: enc.encode(`// Generated from src/lib/scanner/terms.ts\n${EXTENSION_TERMS_SCRIPT}`) });
  files.push({ name: "darkpattern-xray/config.js", data: enc.encode(`// The scanner this extension sends page signals to.\nvar XRAY_SERVER = ${JSON.stringify(server)};\n`) });

  return new Response(zip(files), {
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": 'attachment; filename="darkpattern-xray-extension.zip"',
      "Cache-Control": "no-store",
    },
  });
}
