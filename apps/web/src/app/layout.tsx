import { StorageProvider } from "@/modules/file";
import { THEME_COOKIE, resolveTheme } from "@/modules/theme";
import { QueryProvider } from "@/shared/providers/query-provider";
import { RouteHistoryProvider } from "@/shared/providers/route-history-provider";
import { Toaster } from "@tomato/ui";
import type { Metadata } from "next";
import { Roboto } from "next/font/google";
import { cookies } from "next/headers";
import { NuqsAdapter } from "nuqs/adapters/next/app";
import type { ReactNode } from "react";
import "./globals.css";

const roboto = Roboto({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-roboto",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Tomato",
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const theme = resolveTheme((await cookies()).get(THEME_COOKIE)?.value);

  return (
    <html lang="en" data-theme={theme} className={roboto.variable}>
      <body>
        <NuqsAdapter>
          <QueryProvider>
            <StorageProvider>
              <RouteHistoryProvider>{children}</RouteHistoryProvider>
              <Toaster />
            </StorageProvider>
          </QueryProvider>
        </NuqsAdapter>
      </body>
    </html>
  );
}
