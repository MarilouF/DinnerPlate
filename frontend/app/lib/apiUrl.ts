// Server-only backend base URL, read at runtime (unlike NEXT_PUBLIC_*, which is inlined at build time).
// Defaults to the backend container's published port for local `npm run dev`;
// docker-compose sets API_URL=http://backend:5000/api for the frontend container.
export const API_URL = process.env.API_URL ?? "http://localhost:5000/api";
