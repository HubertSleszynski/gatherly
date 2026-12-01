import { NextRequest, NextResponse } from "next/server";
import { getUser } from "@/lib/auth";
import { bookingSchema } from "@/lib/validation";
import { reserveSeats } from "@/lib/booking";
import { ApiError, asApiError, jsonBody, verifyOrigin } from "@/lib/api";
export async function POST(request: NextRequest) {
  try {
    verifyOrigin(request);
    const user = await getUser();
    if (!user) throw new ApiError(401, "Sign in to book tickets.");
    const input = bookingSchema.parse(await jsonBody(request));
    const booking = await reserveSeats(user.id, input.eventId, input.quantity);
    return NextResponse.json({ ok: true, bookingId: booking.id }, { status: 201 });
  } catch (error) { return asApiError(error); }
}
