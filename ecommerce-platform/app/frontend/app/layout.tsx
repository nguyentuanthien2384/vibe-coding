import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { RootStorefrontShell } from "@/components/layout/root-storefront-shell";

const inter = Inter({
  subsets: ["latin", "vietnamese"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "TechBite - Nạp Năng Lượng Code Phê Hơn",
  description: "Combo Thức Khuya giảm giá 20% — Chỉ dành cho anh em chạy deadline.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi">
      <body className={`${inter.variable} antialiased`}>
        <RootStorefrontShell>{children}</RootStorefrontShell>
      </body>
    </html>
  );
}
