import type { z } from "zod";

const LARGEST = 50_000; // bytes; two Hindi texts of 3,000 characters fit

/**
 * The checked body of a request, or null. Only JSON is accepted: browsers then stop other websites from using our routes.
 * Never log a body here.
 */
export async function readBody<T>(request: Request, schema: z.ZodType<T>): Promise<T | null> {
  if (!/^application\/json\b/i.test(request.headers.get("content-type") ?? "")) return null;
  if (Number(request.headers.get("content-length") ?? 0) > LARGEST) return null;
  const body: unknown = await request.json().catch(() => null);
  return schema.safeParse(body).data ?? null;
}
