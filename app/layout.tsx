import { ThemeProvider } from "@/components/ThemeProvider";
import { Toaster } from "@/components/ui/toaster";
import type { Metadata } from "next";
import { DM_Sans, JetBrains_Mono } from "next/font/google";
import Script from "next/script";
import "./globals.css";

const dmSans = DM_Sans({
	subsets: ["latin"],
	variable: "--font-dm-sans",
	weight: ["400", "500", "600", "700"],
});

const jetbrains = JetBrains_Mono({
	subsets: ["latin"],
	variable: "--font-jetbrains",
	weight: ["400", "500"],
});

const siteUrl = process.env.NEXT_PUBLIC_FRONTEND_URL || "http://localhost:3000";

export const metadata: Metadata = {
	metadataBase: new URL(siteUrl),
	title: {
		default: "Zing | Secure, Anonymous Chat",
		template: "%s | Zing",
	},
	description: "Private, ephemeral chat rooms. No accounts, no traces — just real-time anonymous conversations.",
	keywords: ["anonymous chat", "private chat", "ephemeral messaging", "no account chat", "real-time chat", "secure chat", "temporary chat rooms"],
	authors: [{ name: "Zing" }],
	creator: "Zing",
	robots: {
		index: true,
		follow: true,
		googleBot: { index: true, follow: true },
	},
	openGraph: {
		type: "website",
		siteName: "Zing",
		title: "Zing | Secure, Anonymous Chat",
		description: "Private, ephemeral chat rooms. No accounts, no traces — just real-time anonymous conversations.",
		url: siteUrl,
		images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "Zing — Secure, Anonymous Chat" }],
	},
	twitter: {
		card: "summary_large_image",
		title: "Zing | Secure, Anonymous Chat",
		description: "Private, ephemeral chat rooms. No accounts, no traces — just real-time anonymous conversations.",
		images: ["/opengraph-image"],
	},
};

export default function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	return (
		<html lang="en" suppressHydrationWarning>
			<body className={`${dmSans.variable} ${jetbrains.variable} antialiased`}>
				<Script id="zing-theme-init" strategy="beforeInteractive">
					{`(function(){try{var s=localStorage.getItem('zing-theme');var d=window.matchMedia('(prefers-color-scheme: dark)').matches;var t=s==='light'||s==='dark'?s:(d?'dark':'light');document.documentElement.classList.toggle('dark',t==='dark');}catch(e){}})();`}
				</Script>
				<ThemeProvider>
					{children}
					<Toaster />
				</ThemeProvider>
			</body>
		</html>
	);
}
