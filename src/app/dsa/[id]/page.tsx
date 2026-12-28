import { notFound } from "next/navigation";
import { ProblemView } from "@/components/features/problem-view";
import { PROBLEMS, PROBLEM_BY_ID } from "@/content/dsa";

export const dynamicParams = false;
export const generateStaticParams = () => PROBLEMS.map((p) => ({ id: p.id }));

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  return { title: PROBLEM_BY_ID.get((await params).id)?.title };
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!PROBLEM_BY_ID.has(id)) notFound();
  return <ProblemView key={id} id={id} />;
}
