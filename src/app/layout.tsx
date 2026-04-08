import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "IA Avançada PT Video",
  description:
    "Transforma imagens e vídeos em prompts cinematográficos para IA de vídeo (Kling, Sora, Runway)",
  openGraph: {
    title: "IA Avançada PT Video",
    description:
      "Transforma imagens e vídeos em prompts cinematográficos para IA de vídeo",
    type: "website",
    locale: "pt_PT",
  },
  icons: {
    icon: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
