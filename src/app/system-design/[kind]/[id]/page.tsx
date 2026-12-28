import { notFound } from "next/navigation";
import { ExerciseView } from "@/components/features/design-pages";
import { EXERCISES, EXERCISE_BY_ID } from "@/content/design";

export const dynamicParams = false;
export const generateStaticParams = () => EXERCISES.map((e) => ({ kind: e.kind, id: e.id }));

export default async function Page({ params }: { params: Promise<{ kind: string; id: string }> }) {
  const { kind, id } = await params;
  if (EXERCISE_BY_ID.get(id)?.kind !== kind) notFound();
  return <ExerciseView key={id} id={id} />;
}
