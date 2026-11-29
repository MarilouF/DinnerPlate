export const RecipeCatalogGrid = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="grid gap-2 grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 lg:gap-4">
      {children}
    </div>
  );
};
