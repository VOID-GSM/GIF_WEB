import "@fontsource/press-start-2p";
import "./globals.css";
import { Providers } from "./providers";
import { GoogleAnalytics, ThemeScript } from "@repo/ui";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";
import type { Metadata } from "next";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("metadata");

  return {
    title: { default: "GIF", template: "%s | GIF" },
    description: t("description"),
  };
}

const GA_MEASUREMENT_ID = "G-HG4X4QW7L6";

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
