import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Flora Atlas | 万植图谱",
  description: "A habitat and taxonomy atlas for plants, currently focused on arid xerophytes.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" className="h-full antialiased">
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
