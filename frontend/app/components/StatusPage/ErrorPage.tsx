"use client";

import { useEffect } from "react";
import { CircleAlert } from "lucide-react";
import { StatusPage } from "./StatusPage";

type ErrorPageProps = { error: unknown; retry: () => void };

export const ErrorPage = ({ error, retry }: ErrorPageProps) => {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <StatusPage
      icon={CircleAlert}
      tone="danger"
      title="Something went wrong"
      message="We couldn't load this page. Please try again in a moment."
      onRetry={retry}
    />
  );
};
