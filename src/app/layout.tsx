import type { Metadata } from "next";
import { Geist, Geist_Mono, Noto_Serif_TC } from "next/font/google";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// 中文標題用的襯線字；中文字檔很大，不預先載入，由瀏覽器按需下載字元切片
const serifTC = Noto_Serif_TC({
  variable: "--font-serif-tc",
  weight: ["500", "600", "700"],
  preload: false,
});

export const metadata: Metadata = {
  title: "AI 合約審查器 — 簽名之前，先讀懂每一條條款",
  description: "上傳合約，AI 站在你的立場找出風險條款、缺漏條款，並提供具體修改建議。",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="zh-Hant"
      className={`${geistSans.variable} ${geistMono.variable} ${serifTC.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <Header />
        {children}
        <Footer />
      </body>
    </html>
  );
}
