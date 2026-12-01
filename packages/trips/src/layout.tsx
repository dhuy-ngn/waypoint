import type { ReactNode } from "react";

/** The frame around every trips route. */
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 p-6">
      {children}
    </main>
  );
}
