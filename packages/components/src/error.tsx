"use client";

import { Button } from "@waypoint/shadcn-ui/components/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@waypoint/shadcn-ui/components/empty";
import { CircleAlert } from "lucide-react";

export type PageErrorProps = {
  /** Loads the page again, as Next.js gives it to an error boundary. */
  retry: () => void;
};

/**
 * Shows that a page did not load, the same way across the app. The default
 * export, so that an app's `error.tsx` can re-export it as it is. In
 * production, the error has no details to show, and the server logs it.
 */
export default function PageError({ retry }: PageErrorProps) {
  return (
    <main className="flex min-h-svh p-6">
      <Empty>
        {/* An alert, so that screen readers announce it when it appears. */}
        <EmptyHeader role="alert">
          <EmptyMedia variant="icon">
            <CircleAlert aria-hidden="true" />
          </EmptyMedia>
          <EmptyTitle>This page did not load</EmptyTitle>
          <EmptyDescription>
            Try again. If it still fails, come back later.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button onClick={() => retry()}>Try again</Button>
        </EmptyContent>
      </Empty>
    </main>
  );
}
