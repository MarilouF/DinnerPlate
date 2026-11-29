import { Input } from "@/components/ui/input";
import {
  Duration,
  Effort,
  RecipeType,
  type CreateRecipeState,
} from "../../../types/recipe";
import type { RecipeDraftControls } from "../useRecipeDraft";
import { FormField, fieldErrorId, fieldInputClassName } from "../FormField";
import { EnumSelect } from "../EnumSelect";
import { MinutesInput } from "../MinutesInput";
import { ImagePicker } from "../ImagePicker";

type GeneralStepProps = Pick<
  RecipeDraftControls,
  "draft" | "setField" | "setImageFile" | "clearImage"
> & {
  errors: CreateRecipeState["errors"];
};

export const GeneralStep = ({
  draft,
  setField,
  setImageFile,
  clearImage,
  errors = {},
}: GeneralStepProps) => {
  return (
    <div className="flex flex-col gap-2">
      <FormField id="recipe-name" label="Title" required error={errors.name}>
        <Input
          id="recipe-name"
          value={draft.name}
          onChange={(event) => setField("name", event.target.value)}
          placeholder="Recipe name"
          required
          aria-invalid={errors.name ? true : undefined}
          aria-describedby={errors.name ? fieldErrorId("recipe-name") : undefined}
          className={fieldInputClassName}
        />
      </FormField>
      <ImagePicker draft={draft} setImageFile={setImageFile} clearImage={clearImage} />
      <FormField id="recipe-type" label="Type" required error={errors.type}>
        <EnumSelect
          id="recipe-type"
          options={RecipeType}
          value={draft.type}
          onChange={(value) => setField("type", value)}
          error={errors.type}
        />
      </FormField>
      <div className="grid grid-cols-2 gap-2">
        <FormField id="recipe-effort" label="Effort" required error={errors.effort}>
          <EnumSelect
            id="recipe-effort"
            options={Effort}
            value={draft.effort}
            onChange={(value) => setField("effort", value)}
            error={errors.effort}
          />
        </FormField>
        <FormField
          id="recipe-prep-time"
          label="Prep Time"
          required
          error={errors.prepTimeMinutes}
        >
          <MinutesInput
            id="recipe-prep-time"
            value={draft.prepTimeMinutes}
            onChange={(value) => setField("prepTimeMinutes", value)}
            error={errors.prepTimeMinutes}
          />
        </FormField>
        <FormField
          id="recipe-duration"
          label="Duration"
          required
          error={errors.duration}
        >
          <EnumSelect
            id="recipe-duration"
            options={Duration}
            value={draft.duration}
            onChange={(value) => setField("duration", value)}
            error={errors.duration}
          />
        </FormField>
        <FormField
          id="recipe-cook-time"
          label="Cook Time"
          required
          error={errors.cookTimeMinutes}
        >
          <MinutesInput
            id="recipe-cook-time"
            value={draft.cookTimeMinutes}
            onChange={(value) => setField("cookTimeMinutes", value)}
            error={errors.cookTimeMinutes}
          />
        </FormField>
      </div>
    </div>
  );
};
