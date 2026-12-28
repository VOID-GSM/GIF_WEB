import "@fontsource/press-start-2p";
import "./globals.css";
import { Providers } from "./providers";
import { GoogleAnalytics, ThemeScript } from "@repo/ui";
import { NextIntlClientProvider } from "next-intl";
import { getLocale } from "next-intl/server";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { default: "GIF Admin", template: "%s | GIF Admin" },
  description:
    "광주소프트웨어마이스터고등학교 아이디어 페스티벌 운영·평가 관리 서비스",
};

// GIF_Admin 속성의 GA4 측정 ID
const GA_MEASUREMENT_ID = "G-BLPZ57GRV6";

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const locale = await getLocale();

  return (
    <html lang={locale} suppressHydrationWarning>
      <head>
        <ThemeScript />
        <GoogleAnalytics measurementId={GA_MEASUREMENT_ID} />
      </head>
      <body className="overflow-x-hidden">
        <NextIntlClientProvider>
          <Providers>{children}</Providers>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
