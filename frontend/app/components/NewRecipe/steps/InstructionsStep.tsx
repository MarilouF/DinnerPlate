import { Textarea } from "@/components/ui/textarea";
import type { RecipeDraftControls } from "../useRecipeDraft";

type InstructionsStepProps = Pick<RecipeDraftControls, "draft" | "setField">;

export const InstructionsStep = ({ draft, setField }: InstructionsStepProps) => {
  return (
    <div className="flex h-full flex-col gap-0.5">
      <label htmlFor="recipe-instructions" className="text-lg">
        Instructions
      </label>
      <Textarea
        id="recipe-instructions"
        value={draft.instructions}
        onChange={(event) => setField("instructions", event.target.value)}
        placeholder="Insert instructions here..."
        className="min-h-96 flex-1 rounded-sm border-transparent bg-card text-base md:text-base [field-sizing:fixed]"
      />
    </div>
  );
};
