const Bar = ({ className }: { className: string }) => (
  <div className={`animate-pulse rounded-md bg-muted ${className}`} />
);

export const RecipeFormSkeleton = () => {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-2 p-4">
      <div className="flex items-center justify-between">
        <Bar className="size-8 rounded-full" />
        <Bar className="h-9 w-20 rounded-full" />
      </div>
      <div className="flex flex-col gap-4 pt-4">
        <Bar className="h-10 w-full" />
        <Bar className="h-10 w-full" />
        <div className="grid grid-cols-2 gap-2">
          <Bar className="h-10" />
          <Bar className="h-10" />
          <Bar className="h-10" />
          <Bar className="h-10" />
        </div>
      </div>
    </div>
  );
};
