import { cn } from "cn";

type FormFieldProps = {
  id: string;
  label: string;
  required?: boolean;
  error?: string;
  className?: string;
  children: React.ReactNode;
};

export const fieldErrorId = (id: string) => `${id}-error`;

// Figma input look: contrast background, no visible border until focus/error.
export const fieldInputClassName =
  "h-10 rounded-sm border-transparent bg-card text-base md:text-base";

export const FormField = ({
  id,
  label,
  required,
  error,
  className,
  children,
}: FormFieldProps) => {
  return (
    <div className={cn("flex flex-col gap-0.5", className)}>
      <label htmlFor={id} className="text-lg">
        {label}
        {required && (
          <span className="text-destructive" aria-hidden="true">
            {" "}
            *
          </span>
        )}
      </label>
      {children}
      {error && (
        <p id={fieldErrorId(id)} className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
};
