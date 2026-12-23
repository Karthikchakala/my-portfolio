import { ImageResponse } from "next/og";

export const ogSize = { width: 1200, height: 630 };

export function ogCard(title: string, line: string) {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#000", backgroundImage: "radial-gradient(circle at 88% 20%, #4a3024 0%, #17100c 38%, #000 66%)", color: "#f4f4f3", padding: 72 }}>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: title.length > 16 ? 96 : 120, lineHeight: 1, letterSpacing: -5 }}>{title}</div>
          <div style={{ display: "flex", fontSize: 38, lineHeight: 1.3, marginTop: 32, color: "#a3a3a8", width: 860 }}>{line}</div>
        </div>
        <div style={{ display: "flex", fontSize: 26, color: "#a3a3a8", borderTop: "1px solid #3a3a3d", paddingTop: 24 }}>karthik-chakala.vercel.app</div>
      </div>
    ),
    ogSize,
  );
}
