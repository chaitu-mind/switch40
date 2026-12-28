import { notFound } from "next/navigation";
import { DesignHub } from "@/components/features/design-pages";

export const dynamicParams = false;
export const generateStaticParams = () => [{ kind: "hld" }, { kind: "lld" }];

export default async function Page({ params }: { params: Promise<{ kind: string }> }) {
  const { kind } = await params;
  if (kind !== "hld" && kind !== "lld") notFound();
  return <DesignHub key={kind} kind={kind} />;
}
