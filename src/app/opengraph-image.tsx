import { ImageResponse } from "next/og";

export const alt =
  "IEEE EMBS Cairo University Student Branch Chapter — Biomedical Engineering Systems & Research";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          background:
            "linear-gradient(135deg, #001630 0%, #1c1033 56%, #4a1454 100%)",
          color: "#ffffff",
          position: "relative",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 16,
          }}
        >
          <div
            style={{
              width: 14,
              height: 14,
              borderRadius: 999,
              background: "#ffc627",
            }}
          />
          <span
            style={{
              fontSize: 24,
              fontWeight: 700,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              color: "#ffd24d",
            }}
          >
            IEEE EMBS · Cairo University Student Branch
          </span>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 24,
            maxWidth: 960,
          }}
        >
          <div
            style={{
              fontSize: 76,
              fontWeight: 800,
              lineHeight: 1.04,
              letterSpacing: "-0.03em",
            }}
          >
            Engineering in Medicine and Biology Society
          </div>
          <div
            style={{
              fontSize: 30,
              lineHeight: 1.45,
              color: "rgba(255, 255, 255, 0.84)",
            }}
          >
            Building biomedical systems, clinical technology, and student
            research at Cairo University Faculty of Engineering.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(255, 255, 255, 0.18)",
            paddingTop: 28,
            fontSize: 22,
            color: "rgba(255, 255, 255, 0.72)",
          }}
        >
          <span>embs.ieeecusb.org</span>
          <span>Faculty of Engineering, Giza · IEEE Region 8</span>
        </div>

        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 0,
            height: 10,
            background: "linear-gradient(90deg, #009ca6 0%, #772583 52%, #ffc627 100%)",
          }}
        />
      </div>
    ),
    {
      ...size,
    }
  );
}
