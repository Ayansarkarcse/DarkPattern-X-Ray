import { notFound } from "next/navigation";
import { evalCase } from "@/lib/eval/cases";
import { EvalPage } from "./EvalPage";

export default async function Page(props: PageProps<"/demo/eval/[id]">) {
  const { id } = await props.params;
  const c = evalCase(id);
  if (!c) notFound();
  return <EvalPage html={c.html} />;
}
