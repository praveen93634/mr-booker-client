import type { Metadata } from "next";
import { Inter, Geist_Mono } from "next/font/google";
import { Toaster } from "sonner";
import { QueryProvider } from "@/components/providers/query-provider";
import { ServiceWorkerProvider } from "@/components/providers/service-worker-provider";
import { UIStoreProvider } from "@/components/providers/ui-store-provider";
import { AuthProvider } from "@/features/auth/components/auth-provider";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Mr. Booker — Home Services Operations Desk",
  description:
    "Operations dashboard for managing home service bookings, technicians, and job tracking.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-canvas text-foreground">
        <QueryProvider>
          <ServiceWorkerProvider>
            <UIStoreProvider>
              <AuthProvider>{children}</AuthProvider>
            </UIStoreProvider>
          </ServiceWorkerProvider>
          <Toaster
            position="bottom-right"
            toastOptions={{
              className:
                "!rounded-md !border !border-border !bg-white !text-foreground !shadow-sm !text-sm",
            }}
          />
        </QueryProvider>
      </body>
    </html>
  );
}
