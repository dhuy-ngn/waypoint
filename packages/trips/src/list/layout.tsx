import type { ReactNode } from "react";

/** The heading and frame that `TripsPage` and its loading state share. */
export function TripsPageLayout({ children }: { children: ReactNode }) {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 p-6">
      <h1 className="text-2xl font-semibold">Trips</h1>
      {children}
    </main>
  );
}
