import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUser } from "@/lib/auth";
import { eventSchema } from "@/lib/validation";
import { slugify } from "@/lib/format";
import { ApiError, asApiError, jsonBody, verifyOrigin } from "@/lib/api";

export async function POST(request: NextRequest) {
  try {
    verifyOrigin(request);
    const user = await getUser();
    if (!user) throw new ApiError(401, "Sign in first.");
    if (user.role !== "ORGANIZER") throw new ApiError(403, "Organizer access required.");
    const input = eventSchema.parse(await jsonBody(request));
    if (user.isDemo) {
      if (input.status !== "DRAFT") throw new ApiError(403, "Demo organizers may create drafts only. Use your own account to publish.");
      const demoDrafts = await prisma.event.count({ where: { organizerId: user.id, slug: { startsWith: "demo-" } } });
      if (demoDrafts >= 8) throw new ApiError(429, "This shared demo has reached its draft limit.");
    } else {
      const owned = await prisma.event.count({ where: { organizerId: user.id } });
      if (owned >= 30) throw new ApiError(429, "This demo limits each organizer to 30 events.");
    }
    const event = await prisma.event.create({
      data: {
        ...input,
        startsAt: new Date(input.startsAt), endsAt: new Date(input.endsAt),
        slug: `${user.isDemo ? "demo-" : ""}${slugify(input.title) || "event"}-${crypto.randomUUID().slice(0, 7)}`,
        availableSeats: input.capacity,
        organizerId: user.id,
      },
      select: { id: true, slug: true },
    });
    return NextResponse.json({ ok: true, ...event }, { status: 201 });
  } catch (error) { return asApiError(error); }
}
