import { connection } from "next/server";
import { API_URL } from "../../../lib/apiUrl";

/** Streams an uploaded image from the backend, which the browser can't reach directly. */
export async function GET(_request: Request, { params }: RouteContext<"/api/images/[id]">) {
  await connection();
  const { id } = await params;
  try {
    const response = await fetch(`${API_URL}/images/${encodeURIComponent(id)}`);
    if (!response.ok) return new Response(null, { status: response.status === 404 ? 404 : 502 });
    const headers = new Headers();
    for (const name of ["content-type", "content-length", "cache-control", "etag", "last-modified"]) {
      const value = response.headers.get(name);
      if (value) headers.set(name, value);
    }
    return new Response(response.body, { status: 200, headers });
  } catch (error) {
    console.error("Error fetching image:", error);
    return new Response(null, { status: 502 });
  }
}
