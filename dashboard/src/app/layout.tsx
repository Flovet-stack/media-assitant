import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { Poppins } from "next/font/google";
import { readEntries, readIdeas } from "@/lib/posts";
import { AppShell } from "@/components/app-shell";
import "./globals.css";

const poppins = Poppins({ variable: "--font-poppins", subsets: ["latin"], weight: ["400", "500", "600"] });

export const metadata: Metadata = {
  title: "Content studio",
  description: "Plan, review and approve posts",
};

async function Shell({ children }: { children: React.ReactNode }) {
  await connection(); // always read the files fresh
  const counts = { review: readEntries().filter((e) => e.status === "draft").length, ideas: readIdeas().length };
  return <AppShell counts={counts}>{children}</AppShell>;
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${poppins.variable} antialiased`}>
      <body>
        <Suspense>
          <Shell>{children}</Shell>
        </Suspense>
      </body>
    </html>
  );
}
