import { Construction } from "lucide-react";
import { useLocation } from "react-router-dom";

export default function AdminPlaceholderPage() {
  const location = useLocation();
  const title = location.pathname.split("/").pop()?.replaceAll("-", " ") || "module";

  return <main className="p-5 sm:p-8"><div className="mx-auto max-w-4xl rounded-3xl border border-dashed border-neutral-300 bg-white px-6 py-16 text-center shadow-soft"><div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-primary/10 text-primary"><Construction className="h-6 w-6" /></div><h1 className="mt-6 font-syne text-2xl font-bold capitalize text-neutral-900">{title}</h1><p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-neutral-500">This protected workspace is reserved for a later implementation stage. No data operations are available yet.</p></div></main>;
}