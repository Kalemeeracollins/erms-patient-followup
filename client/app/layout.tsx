import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Careflow | Patient follow-up management",
  description: "A clear, secure workspace for coordinating hospital patient follow-up care.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased"><body className="min-h-full">{children}</body></html>
  );
}
