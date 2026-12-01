import { NextRequest, NextResponse } from "next/server";
import { getUser } from "@/lib/auth";
import { cancelBooking } from "@/lib/booking";
import { ApiError, asApiError, verifyOrigin } from "@/lib/api";
export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    verifyOrigin(request);
    const user = await getUser();
    if (!user) throw new ApiError(401, "Sign in first.");
    const { id } = await params;
    await cancelBooking(user.id, id);
    return NextResponse.json({ ok: true });
  } catch (error) { return asApiError(error); }
}
