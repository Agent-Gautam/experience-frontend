"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider } from "next-themes";
import { useState } from "react";
import ThemeToggle from "@/components/ui/theme-toggle";
import GoalDetailsProvider from "@/modules/goal/components/goal-details-provider.component";

export default function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => new QueryClient());

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
        <GoalDetailsProvider>
          <div className="flex min-h-0 flex-1 flex-col">
            <div className="flex shrink-0 justify-end px-4 pt-3">
              <ThemeToggle />
            </div>
            {children}
          </div>
        </GoalDetailsProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
