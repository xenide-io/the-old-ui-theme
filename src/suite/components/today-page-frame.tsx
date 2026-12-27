"use client";

import type { ReactNode } from "react";

/** Today page content wrapper, with the shared page inset and sticky header. */
export function TodayPageFrame({ children }: { children: ReactNode }) {
  return (
    <div
      data-test="today-page"
      className="today-page-frame relative flex min-h-0 w-full flex-1 flex-col overflow-x-clip"
    >
      <div
        data-width="full"
        className="suite-page-stage suite-page-inset relative z-[1] flex w-full min-w-0 flex-1 flex-col [&_.list-row]:min-h-[3.25rem] [&_.list-row]:sm:min-h-[2.75rem]"
      >
        {children}
      </div>
    </div>
  );
}
