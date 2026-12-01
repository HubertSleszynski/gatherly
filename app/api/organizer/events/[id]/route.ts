import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUser } from "@/lib/auth";
import { eventSchema } from "@/lib/validation";
import { ApiError, asApiError, jsonBody, verifyOrigin } from "@/lib/api";

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    verifyOrigin(request);
    const user = await getUser();
    if (!user) throw new ApiError(401, "Sign in first.");
    if (user.role !== "ORGANIZER") throw new ApiError(403, "Organizer access required.");
    const { id } = await params;
    const input = eventSchema.parse(await jsonBody(request));
    const event = await prisma.$transaction(async (tx) => {
      // Use an explicit row lock to protect the capacity invariant while bookings occur.
      await tx.$queryRaw`SELECT id FROM "Event" WHERE id = ${id} FOR UPDATE`;
      const current = await tx.event.findUnique({ where: { id } });
      if (!current || current.organizerId !== user.id) throw new ApiError(404, "Event not found.");
      if (user.isDemo && !current.slug.startsWith("demo-")) throw new ApiError(403, "Seeded events are read-only in the shared demo.");
      if (user.isDemo && input.status !== "DRAFT") throw new ApiError(403, "Demo organizers may save drafts only.");
      const reserved = current.capacity - current.availableSeats;
      if (input.capacity < reserved) throw new ApiError(409, `Capacity cannot be below ${reserved} reserved seats.`);
      if (reserved > 0 && current.status === "PUBLISHED" && input.status === "DRAFT") throw new ApiError(409, "You cannot unpublish an event with active bookings. Contact your attendees instead.");
      if (input.startsAt !== current.startsAt.toISOString() && new Date(input.startsAt) <= new Date()) {
        throw new ApiError(400, "New start date must be in the future.");
      }
      return tx.event.update({
        where: { id },
        data: { ...input, startsAt: new Date(input.startsAt), endsAt: new Date(input.endsAt), availableSeats: input.capacity - reserved },
        select: { slug: true },
      });
    });
    return NextResponse.json({ ok: true, ...event });
  } catch (error) { return asApiError(error); }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    verifyOrigin(request);
    const user = await getUser();
    if (!user || user.role !== "ORGANIZER") throw new ApiError(401, "Organizer access required.");
    const { id } = await params;
    await prisma.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT id FROM "Event" WHERE id = ${id} FOR UPDATE`;
      const current = await tx.event.findUnique({ where: { id }, include: { _count: { select: { bookings: true } } } });
      if (!current || current.organizerId !== user.id) throw new ApiError(404, "Event not found.");
      if (user.isDemo && !current.slug.startsWith("demo-")) throw new ApiError(403, "Seeded events are read-only.");
      if (current.status !== "DRAFT" || current._count.bookings > 0) throw new ApiError(409, "Only draft events without reservations can be deleted.");
      await tx.event.delete({ where: { id } });
    });
    return NextResponse.json({ ok: true });
  } catch (error) { return asApiError(error); }
}
