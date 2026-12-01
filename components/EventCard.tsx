import Link from "next/link";
import { ArrowUpRight, MapPin } from "lucide-react";
import type { Event } from "@prisma/client";
import EventVisual from "@/components/EventVisual";
import { formatDate, formatDay, formatMonth, formatPrice } from "@/lib/format";
export default function EventCard({ event }: { event: Event }) {
  const soldOut = event.availableSeats <= 0;
  return <Link className="event-card" href={`/events/${event.slug}`}>
    <EventVisual imageKey={event.imageKey} className="event-card-photo">
      <span className="card-category">{event.category}</span>
      <span className="card-image-arrow"><ArrowUpRight size={19} /></span>
    </EventVisual>
    <div className="event-card-body"><div className="date-tile"><strong>{formatDay(event.startsAt)}</strong><span>{formatMonth(event.startsAt)}</span></div>
      <div className="event-card-info"><span className="event-meta-date">{formatDate(event.startsAt)}</span><h3>{event.title}</h3><p><MapPin size={14} /> {event.city} · {event.venue}</p>
      <div className="event-card-bottom"><span className={soldOut ? "sold-out" : "price-label"}>{soldOut ? "Sold out" : formatPrice(event.priceCents)}</span><span className="event-card-learn">View event <ArrowUpRight size={16} /></span></div>
      </div>
    </div>
  </Link>;
}
