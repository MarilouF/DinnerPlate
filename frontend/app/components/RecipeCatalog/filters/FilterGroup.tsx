import { Collapsible } from "@base-ui/react/collapsible";
import { ChevronDown } from "lucide-react";

type FilterGroupProps = {
  label: string;
  children: React.ReactNode;
};

/** Collapsible card holding one filter category's options (open by default). */
export const FilterGroup = ({ label, children }: FilterGroupProps) => {
  return (
    <Collapsible.Root defaultOpen className="rounded-2xl bg-card p-2">
      <Collapsible.Trigger className="group flex w-full items-center gap-2 rounded-xl px-2 py-1 font-bold outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
        <ChevronDown
          className="size-4 transition-transform duration-150 group-data-panel-open:rotate-180"
          aria-hidden
        />
        {label}
      </Collapsible.Trigger>
      <Collapsible.Panel className="flex h-(--collapsible-panel-height) flex-col overflow-hidden transition-[height] duration-150 ease-out data-ending-style:h-0 data-starting-style:h-0">
        <div className="flex flex-col pt-1" role="group" aria-label={label}>
          {children}
        </div>
      </Collapsible.Panel>
    </Collapsible.Root>
  );
};
