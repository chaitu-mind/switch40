import { notFound } from "next/navigation";
import { TrackPage } from "@/components/features/track-page";
import { TRACKS, type TrackId } from "@/content/types";

export const dynamicParams = false;
export const generateStaticParams = () => TRACKS.map((t) => ({ track: t.id }));

export async function generateMetadata({ params }: { params: Promise<{ track: string }> }) {
  const { track } = await params;
  return { title: TRACKS.find((t) => t.id === track)?.name };
}

export default async function Page({ params }: { params: Promise<{ track: string }> }) {
  const { track } = await params;
  if (!TRACKS.some((t) => t.id === track)) notFound();
  return <TrackPage key={track} track={track as TrackId} />;
}
