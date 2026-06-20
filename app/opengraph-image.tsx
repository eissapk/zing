import { ImageResponse } from "next/og";

export const runtime = "edge";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
	return new ImageResponse(
		<div
			style={{
				width: "100%",
				height: "100%",
				display: "flex",
				flexDirection: "column",
				alignItems: "center",
				justifyContent: "center",
				background: "linear-gradient(135deg, #0f0a1e 0%, #1a0f2e 60%, #071929 100%)",
				fontFamily: "sans-serif",
			}}
		>
			<div
				style={{
					width: 96,
					height: 96,
					borderRadius: 22,
					background: "linear-gradient(135deg, #8b5cf6, #06b6d4)",
					display: "flex",
					alignItems: "center",
					justifyContent: "center",
					marginBottom: 32,
					boxShadow: "0 0 60px -10px rgba(139,92,246,0.5)",
				}}
			>
				<svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
					<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />
				</svg>
			</div>

			<div style={{ fontSize: 88, fontWeight: 700, color: "white", letterSpacing: "-2px", marginBottom: 16 }}>
				Zing
			</div>

			<div style={{ fontSize: 28, color: "#a78bfa", textAlign: "center", maxWidth: 700 }}>
				Secure, Anonymous Chat
			</div>

			<div style={{ fontSize: 20, color: "#4b5563", textAlign: "center", marginTop: 12 }}>
				No accounts. No traces. Just conversations.
			</div>
		</div>,
		{ ...size }
	);
}
