import { ImageResponse } from "next/og";

export const size = {
  width: 180,
  height: 180,
};

export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          borderRadius: 42,
          background: "#111519",
          border: "4px solid #252C30",
        }}
      >
        <svg width="118" height="118" viewBox="0 0 48 48" fill="none">
          <path
            d="M11 33V15l13 13 13-13v18"
            stroke="#10B981"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="36" cy="11" r="2" fill="#34D399" />
        </svg>
      </div>
    ),
    size,
  );
}
