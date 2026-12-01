import "server-only";
import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import { prisma } from "@/lib/prisma";

const COOKIE_NAME = "gatherly_session";
const DURATION = 60 * 60 * 24 * 7;

function signingKey() {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32 || secret.startsWith("REPLACE_WITH_")) {
    throw new Error("AUTH_SECRET must contain at least 32 random characters.");
  }
  return new TextEncoder().encode(secret);
}
export async function createSession(userId: string) {
  const token = await new SignJWT({ sub: userId })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(signingKey());
  (await cookies()).set(COOKIE_NAME, token, {
    httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: DURATION,
  });
}
export async function deleteSession() {
  (await cookies()).delete(COOKIE_NAME);
}
export async function getUser() {
  const token = (await cookies()).get(COOKIE_NAME)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, signingKey(), { algorithms: ["HS256"] });
    if (typeof payload.sub !== "string") return null;
    return prisma.user.findUnique({
      where: { id: payload.sub },
      select: { id: true, name: true, email: true, role: true, isDemo: true },
    });
  } catch { return null; }
}
export type SessionUser = NonNullable<Awaited<ReturnType<typeof getUser>>>;
