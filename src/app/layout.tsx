import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://centurio-interior.com"),
  title: "Centurio Designs | Interior Design Studio in Jaipur",
  description:
    "Centurio Designs creates bespoke residential and commercial interiors in Jaipur, Rajasthan.",
  keywords:
    "luxury interior design, architecture studio, modern architecture, 3D interior rendering, Jaipur, Rajasthan, bespoke furniture, TURNKEY luxury",
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/icon.png", type: "image/png" },
    ],
    apple: [{ url: "/apple-icon.png" }],
  },
  openGraph: {
    title: "Centurio Designs | Interior Design Studio in Jaipur",
    description:
      "Centurio Designs creates bespoke residential and commercial interiors in Jaipur, Rajasthan.",
    type: "website",
    locale: "en_IN",
    images: [{ url: "/logo.png" }],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className="bg-ivory text-charcoal antialiased flex flex-col min-h-screen">
        {/* Global Floating Top Navbar */}
        <a className="studio-skip" href="#main-content">Skip to content</a>
        <Navbar />

        {/* Main Content Area */}
        <main id="main-content" className="flex-grow">{children}</main>

        {/* Global Bottom Luxury Footer */}
        <Footer />

      </body>
    </html>
  );
}
