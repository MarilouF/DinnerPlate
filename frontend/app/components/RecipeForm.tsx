'use client';

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import type { Recipe, RecipeFormProps, Category } from "../types/recipe";

function RecipeForm({ onSubmit, existingRecipe }: RecipeFormProps) {
  const [formData, setFormData] = useState<Recipe>({
    name: "",
    description: "",
    category_id: 1,
    instructions: "",
    prep_time_minutes: 0,
    cook_time_minutes: 0,
    servings: 1,
  });

  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    if (existingRecipe) {
      setFormData(existingRecipe);
    }
  }, [existingRecipe]);

  const fetchCategories = async () => {
    try {
      const response = await fetch('/api/categories');
      const data: Category[] = await response.json();
      setCategories(data);
    } catch (error) {
      console.error("Error fetching categories:", error);
    }
  };

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.SubmitEvent) => {
    e.preventDefault();
    if (onSubmit) {
      const result = await onSubmit(formData);
      // Form will be updated by parent after successful submit
    }
  };

  return (
    <Card className="mx-auto w-full max-w-xl">
      <CardHeader>
        <CardTitle className="text-center text-xl">
          {existingRecipe ? "Edit Recipe" : "Add New Recipe"}
        </CardTitle>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit} className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="name">Recipe Name *</Label>
            <Input
              id="name"
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={3}
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="category_id">Category</Label>
            <NativeSelect
              id="category_id"
              name="category_id"
              value={formData.category_id}
              onChange={handleChange}
              className="w-full"
            >
              {categories.map((cat) => (
                <NativeSelectOption key={cat.id} value={cat.id}>
                  {cat.name}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="prep_time_minutes">Prep Time (minutes)</Label>
              <Input
                id="prep_time_minutes"
                type="number"
                name="prep_time_minutes"
                value={formData.prep_time_minutes}
                onChange={handleChange}
                required
                min="0"
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="cook_time_minutes">Cook Time (minutes)</Label>
              <Input
                id="cook_time_minutes"
                type="number"
                name="cook_time_minutes"
                value={formData.cook_time_minutes}
                onChange={handleChange}
                required
                min="0"
              />
            </div>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="servings">Servings</Label>
            <Input
              id="servings"
              type="number"
              name="servings"
              value={formData.servings}
              onChange={handleChange}
              required
              min="1"
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="instructions">Instructions</Label>
            <Textarea
              id="instructions"
              name="instructions"
              value={formData.instructions}
              onChange={handleChange}
              rows={6}
              required
            />
          </div>

          <div className="mt-2 flex gap-2">
            <Button type="submit" size="lg" className="flex-1">
              {existingRecipe ? "Update Recipe" : "Add Recipe"}
            </Button>
            <Button
              type="button"
              size="lg"
              variant="outline"
              onClick={() => window.history.back()}
            >
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

export default RecipeForm;
