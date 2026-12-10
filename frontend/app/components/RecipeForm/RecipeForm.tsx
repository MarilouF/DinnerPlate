"use client";

import {
  startTransition,
  useActionState,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useToast } from "@/components/ui/toast";
import type { CreateRecipeState, RecipeDraft } from "../../types/recipe";
import { useRecipeDraft } from "./useRecipeDraft";
import { RecipeFormTopBar } from "./RecipeFormTopBar";
import { StepCarousel } from "./StepCarousel";
import { RecipeFormNav } from "./RecipeFormNav";
import { GeneralStep } from "./steps/GeneralStep";
import { IngredientsStep } from "./steps/IngredientsStep";
import { InstructionsStep } from "./steps/InstructionsStep";

const STEP_COUNT = 3;
const SLIDE_DURATION_MS = 300;

type RecipeFormProps = {
  /** Server action that saves the draft; redirects on success, returns errors otherwise. */
  action: (prev: CreateRecipeState, draft: RecipeDraft) => Promise<CreateRecipeState>;
  /** Prefilled values when editing. */
  initialDraft?: RecipeDraft;
  /** Ingredients saved as staples before (normalized); pre-checked when added. */
  knownStaples?: string[];
  /** Where the back arrow goes. */
  backHref?: string;
};

export const RecipeForm = ({
  action,
  initialDraft,
  backHref,
  knownStaples = [],
}: RecipeFormProps) => {
  const knownStapleSet = useMemo(() => new Set(knownStaples), [knownStaples]);
  const [step, setStep] = useState(0);
  const {
    draft,
    setField,
    addIngredient,
    updateIngredient,
    removeIngredient,
    setStaple,
    reset,
    setImageFile,
    clearImage,
  } = useRecipeDraft(initialDraft, knownStapleSet);
  // Next keeps visited pages alive (React <Activity>), so this form survives the
  // redirect after a successful save. Reset it when it gets hidden, so coming back
  // to it doesn't show the submitted draft.
  const shouldReset = useRef(false);
  const toast = useToast();
  const [state, formAction, pending] = useActionState(
    async (prev: CreateRecipeState, draft: RecipeDraft) => {
      const next = await action(prev, draft);
      // Only a failed save returns here; a successful one redirects.
      shouldReset.current = false;
      if (next.message) toast.add({ type: "error", title: next.message });
      return next;
    },
    {},
  );

  useLayoutEffect(() => {
    return () => {
      if (!shouldReset.current) return;
      shouldReset.current = false;
      reset();
      setStep(0);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- cleanup only runs when the form is hidden
  }, []);

  // Every required field lives on the first step: slide back to it on errors
  // and focus the first invalid field once the slide has finished.
  useEffect(() => {
    if (!state.errors) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reacting to the server response
    setStep(0);
    const timeout = setTimeout(() => {
      document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
    }, SLIDE_DURATION_MS);
    return () => clearTimeout(timeout);
  }, [state]);

  return (
    // Exactly one viewport tall: the carousel takes the remaining space and
    // scrolls internally, so the nav buttons never get pushed below the fold.
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        shouldReset.current = true;
        startTransition(() => formAction(draft));
      }}
      className="mx-auto flex h-dvh w-full max-w-md flex-col gap-2 p-4"
    >
      <RecipeFormTopBar pending={pending} backHref={backHref} />
      <StepCarousel step={step} onStepChange={setStep}>
        {[
          <GeneralStep
            key="general"
            draft={draft}
            setField={setField}
            setImageFile={setImageFile}
            clearImage={clearImage}
            errors={state.errors}
          />,
          <IngredientsStep
            key="ingredients"
            draft={draft}
            addIngredient={addIngredient}
            updateIngredient={updateIngredient}
            removeIngredient={removeIngredient}
            setStaple={setStaple}
          />,
          <InstructionsStep key="instructions" draft={draft} setField={setField} />,
        ]}
      </StepCarousel>
      <RecipeFormNav
        step={step}
        stepCount={STEP_COUNT}
        pending={pending}
        onPrevious={() => setStep((s) => Math.max(0, s - 1))}
        onNext={() => setStep((s) => Math.min(STEP_COUNT - 1, s + 1))}
      />
    </form>
  );
};
