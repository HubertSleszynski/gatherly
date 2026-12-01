import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { registerSchema } from "@/lib/validation";
import { createSession } from "@/lib/auth";
import { ApiError, asApiError, jsonBody, verifyOrigin } from "@/lib/api";

export async function POST(request: NextRequest) {
  try {
    verifyOrigin(request);
    const parsed = registerSchema.parse(await jsonBody(request));
    const existing = await prisma.user.findUnique({ where: { email: parsed.email }, select: { id: true } });
    if (existing) throw new ApiError(409, "An account with this email already exists.");
    const user = await prisma.user.create({
      data: { name: parsed.name, email: parsed.email, passwordHash: await bcrypt.hash(parsed.password, 12) },
    });
    await createSession(user.id);
    return NextResponse.json({ ok: true, role: user.role }, { status: 201 });
  } catch (error) {
    if (typeof error === "object" && error && "code" in error && error.code === "P2002") {
      return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
    }
    return asApiError(error);
  }
}
