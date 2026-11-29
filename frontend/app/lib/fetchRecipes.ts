import { Recipe } from "../types/recipe";

// TODO: Fetch
export const fetchRecipes = async (): Promise<Recipe[]> => {
  //   try {
  //     console.log("Fetching recipes...");
  //     const response = await fetch("/api/recipes");
  //     console.log("Response status:", response.status);
  //     const text = await response.text();
  //     console.log("Response text:", text.substring(0, 100));
  //     const data: Recipe[] = await response.json();
  //     console.log("Fetched recipes:", data);
  //     return data;
  //   } catch (error) {
  //     console.error("Error fetching recipes:", error);
  //     return [];
  //   }
  return [
    {
      name: "Pasta Carbonara with a long long name hihiihihih",
      description:
        "A classic Italian pasta dish with eggs, cheese, pancetta, and black pepper.",
      category_id: 0,
      instructions: "do it",
      prep_time_minutes: 0,
      cook_time_minutes: 0,
      servings: 0,
    },
    {
      name: "Fettuccine Alfredo",
      description:
        "A creamy Italian pasta dish with fettuccine and a rich Alfredo sauce.",
      category_id: 0,
      instructions: "do it",
      prep_time_minutes: 0,
      cook_time_minutes: 0,
      servings: 0,
    },
    {
      name: "Pasta Carbonara 1",
      description:
        "A classic Italian pasta dish with eggs, cheese, pancetta, and black pepper.",
      category_id: 0,
      instructions: "do it",
      prep_time_minutes: 0,
      cook_time_minutes: 0,
      servings: 0,
    },
    {
      name: "Fettuccine Alfredo 1",
      description:
        "A creamy Italian pasta dish with fettuccine and a rich Alfredo sauce.",
      category_id: 0,
      instructions: "do it",
      prep_time_minutes: 0,
      cook_time_minutes: 0,
      servings: 0,
    },
    {
      name: "Pasta Carbonara 2",
      description:
        "A classic Italian pasta dish with eggs, cheese, pancetta, and black pepper.",
      category_id: 0,
      instructions: "do it",
      prep_time_minutes: 0,
      cook_time_minutes: 0,
      servings: 0,
    },
    {
      name: "Fettuccine Alfredo 2",
      description:
        "A creamy Italian pasta dish with fettuccine and a rich Alfredo sauce.",
      category_id: 0,
      instructions: "do it",
      prep_time_minutes: 0,
      cook_time_minutes: 0,
      servings: 0,
    },
    {
      name: "Pasta Carbonara 3",
      description:
        "A classic Italian pasta dish with eggs, cheese, pancetta, and black pepper.",
      category_id: 0,
      instructions: "do it",
      prep_time_minutes: 0,
      cook_time_minutes: 0,
      servings: 0,
    },
    {
      name: "Fettuccine Alfredo 3",
      description:
        "A creamy Italian pasta dish with fettuccine and a rich Alfredo sauce.",
      category_id: 0,
      instructions: "do it",
      prep_time_minutes: 0,
      cook_time_minutes: 0,
      servings: 0,
    },
    {
      name: "Pasta Carbonara 4",
      description:
        "A classic Italian pasta dish with eggs, cheese, pancetta, and black pepper.",
      category_id: 0,
      instructions: "do it",
      prep_time_minutes: 0,
      cook_time_minutes: 0,
      servings: 0,
    },
    {
      name: "Fettuccine Alfredo 4",
      description:
        "A creamy Italian pasta dish with fettuccine and a rich Alfredo sauce.",
      category_id: 0,
      instructions: "do it",
      prep_time_minutes: 0,
      cook_time_minutes: 0,
      servings: 0,
    },
    {
      name: "Pasta Carbonara 5",
      description:
        "A classic Italian pasta dish with eggs, cheese, pancetta, and black pepper.",
      category_id: 0,
      instructions: "do it",
      prep_time_minutes: 0,
      cook_time_minutes: 0,
      servings: 0,
    },
    {
      name: "Fettuccine Alfredo 5",
      description:
        "A creamy Italian pasta dish with fettuccine and a rich Alfredo sauce.",
      category_id: 0,
      instructions: "do it",
      prep_time_minutes: 0,
      cook_time_minutes: 0,
      servings: 0,
    },
  ];
};
