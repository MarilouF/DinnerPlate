type StepCarouselProps = {
  step: number;
  children: React.ReactNode[];
};

// Steps sit side by side; the track slides so only the active one is visible.
// Off-screen steps are inert so keyboard focus can't reach hidden fields.
export const StepCarousel = ({ step, children }: StepCarouselProps) => {
  return (
    <div className="flex-1 overflow-hidden">
      <div
        className="flex h-full transition-transform duration-300 ease-out motion-reduce:transition-none"
        style={{ transform: `translateX(-${step * 100}%)` }}
      >
        {children.map((child, index) => (
          <section
            key={index}
            inert={index !== step}
            aria-hidden={index !== step}
            className="w-full shrink-0 px-0.5 py-1"
          >
            {child}
          </section>
        ))}
      </div>
    </div>
  );
};
