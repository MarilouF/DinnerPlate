"use client";

import "./globals.css";
import { ErrorPage } from "./components/StatusPage/ErrorPage";

// Replaces the root layout when it fails, so it brings its own <html>/<body>.
export default function GlobalError(props: { error: unknown; retry: () => void }) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <title>Something went wrong</title>
        <ErrorPage {...props} />
      </body>
    </html>
  );
}
