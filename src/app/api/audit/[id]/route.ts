import { buildSelfAudit, selfAuditMarkdown } from "@/lib/selfaudit";
import { getScan } from "@/lib/store";

/** The self-audit draft for a saved scan, as JSON or Markdown (?format=md). */
export async function GET(request: Request, ctx: RouteContext<"/api/audit/[id]">) {
  const { id } = await ctx.params;
  const rec = await getScan(id);
  if (!rec) return Response.json({ error: "No scan with that id." }, { status: 404 });
  const audit = buildSelfAudit(rec);
  const url = new URL(request.url);
  if (url.searchParams.get("format") === "md") {
    return new Response(selfAuditMarkdown(audit, `${url.origin}/r/${id}`), {
      headers: { "Content-Type": "text/markdown; charset=utf-8", "Content-Disposition": `attachment; filename="self-audit-${rec.host.replace(/[^\w.-]/g, "_")}.md"` },
    });
  }
  return Response.json(audit);
}
