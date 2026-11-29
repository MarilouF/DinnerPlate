import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { fieldErrorId } from "./FormField";

type EnumSelectProps<T extends string> = {
  id: string;
  options: Record<string, T>;
  value: T | "";
  onChange: (value: T) => void;
  error?: string;
};

export const EnumSelect = <T extends string>({
  id,
  options,
  value,
  onChange,
  error,
}: EnumSelectProps<T>) => {
  return (
    <NativeSelect
      id={id}
      value={value}
      onChange={(event) => onChange(event.target.value as T)}
      required
      aria-invalid={error ? true : undefined}
      aria-describedby={error ? fieldErrorId(id) : undefined}
      className="w-full [&_select]:h-10 [&_select]:rounded-sm [&_select]:border-transparent [&_select]:bg-card [&_select]:text-base"
    >
      <NativeSelectOption value="" disabled>
        Select...
      </NativeSelectOption>
      {Object.values(options).map((option) => (
        <NativeSelectOption key={option} value={option}>
          {option}
        </NativeSelectOption>
      ))}
    </NativeSelect>
  );
};
