"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider } from "next-themes";
import { useState } from "react";
import Navbar from "@/components/navbar";
import GoalDetailsProvider from "@/modules/goal/components/goal-details-provider.component";

export default function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => new QueryClient());

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
        <GoalDetailsProvider>
          <div className="flex min-h-svh flex-col">
            <Navbar />
            <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col px-4 pb-8 pt-24 sm:px-6 sm:pb-12">
              {children}
            </main>
          </div>
        </GoalDetailsProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
