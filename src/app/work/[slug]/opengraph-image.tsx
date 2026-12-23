import { projectBySlug } from "@/data/projects";
import { ogCard, ogSize } from "@/lib/og";

export const alt = "Case study by Karthik Chakala";
export const size = ogSize;
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const p = projectBySlug((await params).slug);
  return ogCard(p?.name ?? "Karthik Chakala", p?.kicker ?? "Case study");
}
