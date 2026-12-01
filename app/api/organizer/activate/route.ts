import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUser } from "@/lib/auth";
import { ApiError, asApiError, verifyOrigin } from "@/lib/api";

export async function POST(request: NextRequest) {
  try {
    verifyOrigin(request);
    const user = await getUser();
    if (!user) throw new ApiError(401, "Please sign in first.");
    if (user.isDemo) throw new ApiError(403, "Use the organizer demo to try hosting events.");
    await prisma.user.update({ where: { id: user.id }, data: { role: "ORGANIZER" } });
    return NextResponse.json({ ok: true });
  } catch (error) { return asApiError(error); }
}
