"use client";

import { NumberField } from "@base-ui/react/number-field";
import { ChevronDown, ChevronUp } from "lucide-react";
import { cn } from "cn";
import { fieldErrorId } from "./FormField";

type MinutesInputProps = {
  id: string;
  value: number | null;
  onChange: (value: number | null) => void;
  error?: string;
};

export const MinutesInput = ({ id, value, onChange, error }: MinutesInputProps) => {
  return (
    <NumberField.Root
      value={value}
      onValueChange={onChange}
      min={0}
      step={1}
      required
    >
      <NumberField.Group
        className={cn(
          "flex h-10 items-center gap-2 rounded-sm border border-transparent bg-card px-2 transition-colors has-focus-visible:border-ring has-focus-visible:ring-3 has-focus-visible:ring-ring/50",
          error && "border-destructive ring-3 ring-destructive/20",
        )}
      >
        <div className="flex flex-col text-muted-foreground">
          <NumberField.Increment aria-label="Increase" className="leading-none">
            <ChevronUp className="size-3" />
          </NumberField.Increment>
          <NumberField.Decrement aria-label="Decrease" className="leading-none">
            <ChevronDown className="size-3" />
          </NumberField.Decrement>
        </div>
        <NumberField.Input
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? fieldErrorId(id) : undefined}
          inputMode="numeric"
          className="w-full min-w-0 bg-transparent text-base outline-none"
        />
        <span className="text-muted-foreground">min.</span>
      </NumberField.Group>
    </NumberField.Root>
  );
};
