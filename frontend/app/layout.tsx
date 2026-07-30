import type { Metadata } from "next";
import "./globals.css";
import { Toaster } from "sonner";
import { CopilotProvider } from "@/context/CopilotContext";
import { CompanyProvider } from "@/context/CompanyContext";

export const metadata: Metadata = {
  title: "VectorCompliance AI",
  description: "AI Compliance Management Platform",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
    >
      <body
        className="min-h-full flex flex-col antialiased"
      >
        <CompanyProvider>
          <CopilotProvider>
            {children}
          </CopilotProvider>
        </CompanyProvider>

        <Toaster
          position="top-right"
          richColors
        />
      </body>
    </html>
  );
}
