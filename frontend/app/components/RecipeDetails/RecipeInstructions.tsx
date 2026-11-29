import { Card } from "@/components/ui/card";

type RecipeInstructionsProps = {
  instructions: string;
};

export const RecipeInstructions = ({
  instructions,
}: RecipeInstructionsProps) => {
  const steps = instructions
    .split("\n")
    .map((step) => step.trim())
    .filter(Boolean);

  if (steps.length === 0) return null;

  return (
    <Card className="p-2 gap-2">
      {steps.map((step, index) => (
        <p key={index}>{step}</p>
      ))}
    </Card>
  );
};
