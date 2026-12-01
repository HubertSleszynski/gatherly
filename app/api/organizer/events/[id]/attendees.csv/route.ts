import { NextRequest, NextResponse } from "next/server";
import { getUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ApiError, asApiError } from "@/lib/api";

function cell(value: string | number) {
  const raw = String(value);
  // Neutralize spreadsheet formula injection from attendee-supplied names/emails.
  const safe = /^[=+@\-\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${safe.replaceAll('"', '""')}"`;
}
export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getUser();
    if (!user || user.role !== "ORGANIZER") throw new ApiError(401, "Organizer access required.");
    const { id } = await params;
    const event = await prisma.event.findUnique({
      where: { id }, include: { bookings: { include: { user: { select: { name: true, email: true } } }, orderBy: { createdAt: "desc" } } },
    });
    if (!event || event.organizerId !== user.id) throw new ApiError(404, "Event not found.");
    const rows = [
      ["Booking ID", "Name", "Email", "Quantity", "Total PLN", "Status", "Created at"],
      ...event.bookings.map(b => [b.id, b.user.name, b.user.email, b.quantity, (b.totalCents / 100).toFixed(2), b.status, b.createdAt.toISOString()]),
    ];
    const csv = "\uFEFF" + rows.map(row => row.map(cell).join(",")).join("\r\n");
    return new NextResponse(csv, { headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="gatherly-attendees-${event.id.slice(0,12)}.csv"`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    } });
  } catch (error) { return asApiError(error); }
}
