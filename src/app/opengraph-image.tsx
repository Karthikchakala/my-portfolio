import { ogCard, ogSize } from "@/lib/og";

export const alt = "Karthik Chakala, software and AI/ML engineer";
export const size = ogSize;
export const contentType = "image/png";

export default function Image() {
  return ogCard("Karthik Chakala", "Backend and full-stack systems. Machine learning research.");
}
