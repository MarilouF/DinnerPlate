import { Checkbox } from "@/components/ui/checkbox";

type FilterOptionProps = {
  label: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
};

/** One checkbox row; the whole row is the tap target. */
export const FilterOption = ({ label, checked, onCheckedChange }: FilterOptionProps) => {
  return (
    <label className="flex h-9 cursor-pointer items-center gap-3 rounded-xl px-2 hover:bg-muted/60">
      <Checkbox className="size-5" checked={checked} onCheckedChange={onCheckedChange} />
      <span>{label}</span>
    </label>
  );
};
