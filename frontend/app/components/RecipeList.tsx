'use client';

import type { RecipeListProps } from "../types/recipe";

function RecipeList({ recipes, onEdit, onDelete }: RecipeListProps) {
  if (recipes.length === 0) {
    return (
      <div style={{ textAlign: "center", padding: "50px", color: "#666" }}>
        <h2>No recipes yet</h2>
        <p>Add your first recipe to get started!</p>
      </div>
    );
  }

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
        gap: "20px",
      }}
    >
      {recipes.map((recipe) => (
        <div
          key={recipe.id}
          style={{
            border: "1px solid #ddd",
            borderRadius: "8px",
            padding: "15px",
            boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
          }}
        >
          <h3 style={{ margin: "0 0 10px 0", color: "#333" }}>{recipe.name}</h3>
          <p style={{ margin: "0 0 10px 0", color: "#666", fontSize: "0.9em" }}>
            ⏱️ Prep: {recipe.prep_time_minutes}min | Cook:{" "}
            {recipe.cook_time_minutes}min
          </p>
          <p style={{ margin: "0 0 15px 0", color: "#888", fontSize: "0.8em" }}>
            🍽️ Servings: {recipe.servings}
          </p>
          <div style={{ display: "flex", gap: "10px" }}>
            <button
              onClick={() => onEdit(recipe)}
              style={{
                padding: "8px 16px",
                backgroundColor: "#007bff",
                color: "white",
                border: "none",
                borderRadius: "4px",
                cursor: "pointer",
              }}
            >
              Edit
            </button>
            <button
              onClick={() => recipe.id && onDelete(recipe.id)}
              style={{
                padding: "8px 16px",
                backgroundColor: "#dc3545",
                color: "white",
                border: "none",
                borderRadius: "4px",
                cursor: "pointer",
              }}
            >
              Delete
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

export default RecipeList;
