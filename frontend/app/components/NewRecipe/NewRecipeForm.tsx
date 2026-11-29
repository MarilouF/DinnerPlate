"use client";

import { startTransition, useActionState, useEffect, useState } from "react";
import { useToast } from "@/components/ui/toast";
import { createRecipe } from "../../catalog/new/actions";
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

export const NewRecipeForm = () => {
  const [step, setStep] = useState(0);
  const { draft, setField, addIngredient, removeIngredient, setStaple } =
    useRecipeDraft();
  const toast = useToast();
  const [state, formAction, pending] = useActionState(
    async (prev: CreateRecipeState, draft: RecipeDraft) => {
      const next = await createRecipe(prev, draft);
      if (next.message) toast.add({ type: "error", title: next.message });
      return next;
    },
    {},
  );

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
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        startTransition(() => formAction(draft));
      }}
      className="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-2 p-4"
    >
      <RecipeFormTopBar pending={pending} />
      <StepCarousel step={step} onStepChange={setStep}>
        {[
          <GeneralStep
            key="general"
            draft={draft}
            setField={setField}
            errors={state.errors}
          />,
          <IngredientsStep
            key="ingredients"
            draft={draft}
            addIngredient={addIngredient}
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
