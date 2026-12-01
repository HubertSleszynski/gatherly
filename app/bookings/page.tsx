import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowUpRight, CalendarDays, CheckCircle2, MapPin, Ticket } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getUser } from "@/lib/auth";
import EventVisual from "@/components/EventVisual";
import CancelBooking from "@/components/CancelBooking";
import { formatDateLong, formatPrice } from "@/lib/format";
export const metadata:Metadata={title:"My bookings"};
export const dynamic="force-dynamic";
export default async function Bookings({searchParams}:{searchParams:Promise<{success?:string}>}){
  const user=await getUser(); if(!user)redirect("/auth?next=/bookings");
  const params=await searchParams;
  const bookings=await prisma.booking.findMany({where:{userId:user.id},include:{event:true},orderBy:{createdAt:"desc"}});
  const active=bookings.filter(b=>b.status==="ACTIVE");
  return <div className="page-bg"><div className="container dashboard-page"><div className="eyebrow"><span className="eyebrow-dot"/> YOUR EXPERIENCES</div><div className="dashboard-heading"><div><h1>My <em>tickets.</em></h1><p>Everything you've got to look forward to, all in one place.</p></div><Link href="/events" className="btn btn-dark">Find more events <ArrowUpRight size={17}/></Link></div>
    {params.success==="1"&&<div className="alert alert-success"><CheckCircle2 size={19}/> You're all set! Your reservation has been confirmed.</div>}
    <div className="stats-strip"><div><span>UPCOMING RESERVATIONS</span><strong>{active.filter(b=>b.event.startsAt>new Date()).length}</strong></div><div><span>TICKETS RESERVED</span><strong>{active.reduce((a,b)=>a+b.quantity,0)}</strong></div><div><span>EXPERIENCES DISCOVERED</span><strong>{new Set(bookings.map(b=>b.eventId)).size}</strong></div></div>
    <div className="subsection-title"><h2>My reservations</h2><span>{bookings.length} total</span></div>
    {bookings.length ? <div className="booking-list">{bookings.map(b=><div className="ticket-row" key={b.id}><Link href={`/events/${b.event.slug}`} className="ticket-thumb"><EventVisual imageKey={b.event.imageKey}/></Link><div className="ticket-row-content"><div className="ticket-status"><span className={`status-pill ${b.status==="ACTIVE"?"status-active":"status-cancelled"}`}>{b.status==="ACTIVE"?"Confirmed":"Cancelled"}</span><span className="booking-ref">#{b.id.slice(-8).toUpperCase()}</span></div><Link href={`/events/${b.event.slug}`}><h3>{b.event.title}</h3></Link><p><CalendarDays size={15}/> {formatDateLong(b.event.startsAt)} <span>·</span> <MapPin size={15}/> {b.event.city}</p></div><div className="ticket-row-end"><div><span>{b.quantity} {b.quantity===1?"ticket":"tickets"}</span><strong>{formatPrice(b.totalCents)}</strong></div>{b.status==="ACTIVE"&&b.event.startsAt>new Date()&&<CancelBooking id={b.id}/>}</div></div>)}</div> : <div className="empty-state"><Ticket size={33}/><h3>No tickets yet. That can change.</h3><p>Your next great memory is waiting out there.</p><Link href="/events" className="btn btn-dark">Discover events <ArrowUpRight size={18}/></Link></div>}
  </div></div>;
}
