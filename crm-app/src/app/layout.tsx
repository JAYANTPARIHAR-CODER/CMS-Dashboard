import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Obrive Central CMS",
  description: "Obrive Central Content Management System",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}