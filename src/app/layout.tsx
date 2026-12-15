import type { Metadata, Viewport } from "next";
import game from "@/data/game";
import "./globals.css";

export const metadata: Metadata = {
  title: game.config.title,
  description: "공주님을 위한 크리스마스 이벤트 게임 🎄",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#c0392b",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className="h-full antialiased">
      <head>
        {/* 쪽지 / 제목용 손글씨체 (Gaegu). 못 불러오면 기본 글꼴로 보여요 */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link href="https://fonts.googleapis.com/css2?family=Gaegu:wght@400;700&display=swap" rel="stylesheet" />
      </head>
      <body className="min-h-full flex flex-col bg-[#fff3dc]">{children}</body>
    </html>
  );
}
