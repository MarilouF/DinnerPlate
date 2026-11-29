import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";

type RecipeFormNavProps = {
  step: number;
  stepCount: number;
  pending: boolean;
  onPrevious: () => void;
  onNext: () => void;
};

const navButtonClassName = "flex-1 px-4 text-base";

export const RecipeFormNav = ({
  step,
  stepCount,
  pending,
  onPrevious,
  onNext,
}: RecipeFormNavProps) => {
  const isFirst = step === 0;
  const isLast = step === stepCount - 1;

  return (
    <div className="flex gap-2.5 pt-2">
      {!isFirst && (
        <Button
          type="button"
          variant="secondary"
          size="lg"
          className={navButtonClassName}
          onClick={(event) => {
            event.preventDefault();
            onPrevious();
          }}
        >
          <ArrowLeft />
          Previous
        </Button>
      )}
      {isLast ? (
        <Button
          key="save"
          type="submit"
          size="lg"
          className={navButtonClassName}
          disabled={pending}
        >
          Save
          <Check />
        </Button>
      ) : (
        <Button
          key="next"
          type="button"
          variant="secondary"
          size="lg"
          className={navButtonClassName}
          onClick={(event) => {
            // The Save button replaces this one on the last step; never let
            // this click fall through to a form submit.
            event.preventDefault();
            onNext();
          }}
        >
          Next
          <ArrowRight />
        </Button>
      )}
    </div>
  );
};
