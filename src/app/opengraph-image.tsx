import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "KokorosakiAi";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "#FFFFFF",
          color: "#000000",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 40,
            border: "2px solid #000000",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: 18,
              border: "1px solid #FFCCCC",
            }}
          />
        </div>
        <div style={{ fontSize: 26, letterSpacing: 12, opacity: 0.55 }}>VUP</div>
        <div style={{ fontSize: 92, letterSpacing: 6, marginTop: 18 }}>KokorosakiAi</div>
        <div
          style={{
            marginTop: 34,
            width: 220,
            height: 6,
            background: "#FFCCCC",
          }}
        />
        <div style={{ fontSize: 24, marginTop: 28, opacity: 0.45, letterSpacing: 4 }}>
          OFFICIAL WEBSITE
        </div>
      </div>
    ),
    size
  );
}
