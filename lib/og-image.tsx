import fs from "node:fs";
import path from "node:path";
import { ImageResponse } from "next/og";
import { ogImage } from "./seo";

const logo = `data:image/svg+xml;base64,${fs
  .readFileSync(path.join(process.cwd(), "public", "zentaichi_logo.svg"))
  .toString("base64")}`;

export function renderOgImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background:
            "radial-gradient(circle at 88% 12%, rgba(255,159,10,0.28), transparent 42%), linear-gradient(135deg, #1b1c20 0%, #121418 58%, #20170a 100%)",
          color: "#f6f6f4",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={logo} width={56} height={56} alt="" />
            <span style={{ fontSize: 32, fontWeight: 700, letterSpacing: "-0.02em" }}>
              Zentaichi
            </span>
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              padding: "10px 22px",
              borderRadius: 999,
              background: "#ff9f0a",
              color: "#241500",
              fontSize: 22,
              fontWeight: 700,
            }}
          >
            Open to work
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              fontSize: 92,
              fontWeight: 800,
              lineHeight: 0.95,
              letterSpacing: "-0.045em",
            }}
          >
            Ernest Endrino
          </div>
          <div
            style={{
              marginTop: 22,
              fontSize: 38,
              fontWeight: 700,
              color: "#ffbf5c",
              letterSpacing: "-0.02em",
            }}
          >
            Full-Stack Developer
          </div>
          <div
            style={{
              marginTop: 16,
              maxWidth: 900,
              fontSize: 26,
              lineHeight: 1.4,
              color: "#b9bcc2",
            }}
          >
            Laravel, Vue.js and TypeScript systems for national government, law
            enforcement, universities and local government.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(255,255,255,0.15)",
            paddingTop: 24,
            fontSize: 24,
            color: "#b9bcc2",
          }}
        >
          <span style={{ color: "#f6f6f4", fontWeight: 700 }}>zentaichi.me</span>
          <span>Quezon City, Philippines · PHT (UTC+8)</span>
        </div>
      </div>
    ),
    ogImage
  );
}
