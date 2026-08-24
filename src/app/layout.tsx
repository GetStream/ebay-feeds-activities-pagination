import type { Metadata } from "next";
import { AuthModal } from "@/components/comments/AuthModal";
import { UserSessionProvider } from "@/components/comments/UserSession";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import "./globals.css";

export const metadata: Metadata = {
  title: "eBay",
  description:
    "Front-end demo clone of an eBay item page with ten browsable listings. Not affiliated with eBay Inc.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <UserSessionProvider>
          <SiteHeader />
          <main>{children}</main>
          <SiteFooter />
          <AuthModal />
        </UserSessionProvider>
      </body>
    </html>
  );
}
