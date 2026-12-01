import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { loginSchema } from "@/lib/validation";
import { createSession } from "@/lib/auth";
import { ApiError, asApiError, jsonBody, verifyOrigin } from "@/lib/api";

export async function POST(request: NextRequest) {
  try {
    verifyOrigin(request);
    const { email, password } = loginSchema.parse(await jsonBody(request));
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) throw new ApiError(401, "Incorrect email or password.");
    await createSession(user.id);
    return NextResponse.json({ ok: true, role: user.role });
  } catch (error) { return asApiError(error); }
}
