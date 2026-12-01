import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createSession } from "@/lib/auth";
import { ApiError, asApiError, jsonBody, verifyOrigin } from "@/lib/api";

export async function POST(request: NextRequest) {
  try {
    verifyOrigin(request);
    const { role } = await jsonBody(request);
    if (role !== "attendee" && role !== "organizer") throw new ApiError(400, "Invalid demo role.");
    const email = role === "organizer" ? "demo.organizer@gatherly.dev" : "demo.attendee@gatherly.dev";
    const user = await prisma.user.findUnique({ where: { email }, select: { id: true, isDemo: true } });
    if (!user?.isDemo) throw new ApiError(404, "Demo accounts not found. Run npm run db:seed.");
    await createSession(user.id);
    return NextResponse.json({ ok: true });
  } catch (error) { return asApiError(error); }
}
