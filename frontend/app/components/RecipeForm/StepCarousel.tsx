"use client";

import { cn } from "cn";
import { useSwipeSteps } from "./useSwipeSteps";

type StepCarouselProps = {
  step: number;
  onStepChange: (step: number) => void;
  children: React.ReactNode[];
};

// Steps sit side by side; the track slides so only the active one is visible.
// Off-screen steps are inert so keyboard focus can't reach hidden fields.
export const StepCarousel = ({ step, onStepChange, children }: StepCarouselProps) => {
  const { dragOffset, isDragging, handlers } = useSwipeSteps({
    step,
    stepCount: children.length,
    onStepChange,
  });

  return (
    // min-h-0 lets the carousel shrink below its content inside the column
    // flex form; each step then scrolls internally instead of pushing the
    // nav buttons off screen.
    <div className="min-h-0 flex-1 overflow-hidden [touch-action:pan-y]" {...handlers}>
      <div
        className={cn(
          "flex h-full transition-transform duration-300 ease-out motion-reduce:transition-none",
          isDragging && "transition-none",
        )}
        style={{ transform: `translateX(calc(${-step * 100}% + ${dragOffset}px))` }}
      >
        {children.map((child, index) => (
          <section
            key={index}
            inert={index !== step}
            aria-hidden={index !== step}
            className="h-full w-full shrink-0 overflow-y-auto overscroll-contain px-0.5 py-1"
          >
            {child}
          </section>
        ))}
      </div>
    </div>
  );
};
