/** Same-origin URL for an uploaded image (proxied to the backend by app/api/images/[id]). */
export const recipeImageUrl = (imageId: string) => `/api/images/${encodeURIComponent(imageId)}`;
