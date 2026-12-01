import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { ApiError } from "@/lib/api";

/**
 * Atomic seat reservation. updateMany is a conditional SQL UPDATE, so two
 * simultaneous clients cannot both decrement the same final seat.
 * Event seat decrement and booking insertion commit or roll back together.
 */
export async function reserveSeats(userId: string, eventId: string, quantity: number) {
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 6) throw new ApiError(400, "Choose between 1 and 6 tickets.");
  try {
    return await prisma.$transaction(async (tx) => {
      const event = await tx.event.findUnique({ where: { id: eventId } });
      if (!event || event.status !== "PUBLISHED") throw new ApiError(404, "Event is not available.");
      if (event.startsAt <= new Date()) throw new ApiError(409, "Bookings for this event have closed.");
      const result = await tx.event.updateMany({
        where: { id: eventId, status: "PUBLISHED", startsAt: { gt: new Date() }, availableSeats: { gte: quantity } },
        data: { availableSeats: { decrement: quantity } },
      });
      if (result.count !== 1) throw new ApiError(409, "Not enough tickets left. Try a smaller quantity.");
      return tx.booking.create({
        data: { userId, eventId, quantity, totalCents: event.priceCents * quantity },
        select: { id: true },
      });
    }, { maxWait: 5000, timeout: 10000 });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && (error.code === "P2034" || error.code === "P2028")) {
      throw new ApiError(409, "The seats changed while booking. Please try again.");
    }
    throw error;
  }
}

export async function cancelBooking(userId: string, bookingId: string) {
  return prisma.$transaction(async (tx) => {
    const booking = await tx.booking.findUnique({ where: { id: bookingId }, include: { event: { select: { startsAt: true } } } });
    if (!booking || booking.userId !== userId) throw new ApiError(404, "Booking not found.");
    if (booking.event.startsAt <= new Date()) throw new ApiError(409, "This event has already started.");
    const claimed = await tx.booking.updateMany({
      where: { id: bookingId, userId, status: "ACTIVE" },
      data: { status: "CANCELLED", cancelledAt: new Date() },
    });
    if (claimed.count !== 1) throw new ApiError(409, "Booking has already been cancelled.");
    await tx.event.update({ where: { id: booking.eventId }, data: { availableSeats: { increment: booking.quantity } } });
    return { ok: true };
  }, { maxWait: 5000, timeout: 10000 });
}
