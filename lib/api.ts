import { NextRequest, NextResponse } from "next/server";
import { ZodError } from "zod";

export class ApiError extends Error {
  constructor(public status: number, message: string) { super(message); }
}
export function verifyOrigin(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (!origin) return;
  let originHost: string;
  try { originHost = new URL(origin).host; }
  catch { throw new ApiError(403, "Invalid request origin."); }
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? request.nextUrl.host;
  if (originHost !== host) throw new ApiError(403, "Invalid request origin.");
}
export function asApiError(error: unknown) {
  if (error instanceof ApiError) return NextResponse.json({ error: error.message }, { status: error.status });
  if (error instanceof ZodError) return NextResponse.json({ error: error.issues[0]?.message ?? "Invalid input.", details: error.flatten() }, { status: 400 });
  console.error("API error:", error);
  return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
}
export async function jsonBody(request: NextRequest) {
  try { return await request.json(); }
  catch { throw new ApiError(400, "Invalid JSON body."); }
}
