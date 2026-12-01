import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowDownToLine, ArrowLeft, CalendarDays, MapPin, Ticket, UsersRound } from "lucide-react";
import { getUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatDate, formatPrice } from "@/lib/format";
export const metadata: Metadata = { title: "Event attendees" };
export const dynamic = "force-dynamic";
export default async function AttendeesPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await getUser(); if (!user || user.role !== "ORGANIZER") redirect("/organizer");
  const { id } = await params;
  const event = await prisma.event.findUnique({
    where: { id }, include: { bookings: { orderBy: { createdAt: "desc" }, include: { user: { select: { name: true, email: true } } } } },
  });
  if (!event || event.organizerId !== user.id) notFound();
  const active = event.bookings.filter(b => b.status === "ACTIVE");
  const tickets = active.reduce((a, b) => a + b.quantity, 0);
  return <div className="page-bg"><div className="container dashboard-page"><Link href="/organizer" className="back-link"><ArrowLeft size={17}/> Back to dashboard</Link>
    <div className="eyebrow"><span className="eyebrow-dot"/> EVENT MANAGEMENT</div>
    <div className="dashboard-heading"><div><h1>Your <em>people.</em></h1><p>{event.title} · {event.city} · {formatDate(event.startsAt)}</p></div><a href={`/api/organizer/events/${event.id}/attendees.csv`} className="btn btn-dark"><ArrowDownToLine size={17}/> Export CSV</a></div>
    <div className="stats-strip"><div><span><UsersRound size={17}/> ATTENDEES</span><strong>{active.length}</strong></div><div><span><Ticket size={17}/> TICKETS RESERVED</span><strong>{tickets}</strong></div><div><span><CalendarDays size={17}/> AVAILABLE SEATS</span><strong>{event.availableSeats}</strong></div></div>
    <div className="subsection-title"><h2>Reservations</h2><span>{event.bookings.length} total</span></div>
    {event.bookings.length ? <div className="attendees-table-scroll"><table className="attendees-table"><thead><tr><th>Attendee</th><th>Booking</th><th>Tickets</th><th>Value</th><th>Status</th><th>Booked</th></tr></thead><tbody>{event.bookings.map(b => <tr key={b.id}><td><strong>{b.user.name}</strong><small>{b.user.email}</small></td><td><span className="booking-ref">#{b.id.slice(-8).toUpperCase()}</span></td><td>{b.quantity}</td><td>{formatPrice(b.totalCents)}</td><td><span className={`status-pill ${b.status === "ACTIVE" ? "status-active" : "status-cancelled"}`}>{b.status === "ACTIVE" ? "Confirmed" : "Cancelled"}</span></td><td>{formatDate(b.createdAt)}</td></tr>)}</tbody></table></div>
      : <div className="empty-state"><UsersRound size={35}/><h3>Everyone starts somewhere.</h3><p>Once people reserve tickets, their bookings will appear here.</p><Link href={`/events/${event.slug}`} className="btn btn-dark">View your event</Link></div>}
    <p className="privacy-note"><MapPin size={15}/> Attendee names and emails are available only to the event organizer. Handle this information responsibly.</p>
  </div></div>;
}
