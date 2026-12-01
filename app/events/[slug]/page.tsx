import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarDays, Clock3, MapPin, ShieldCheck, Sparkles, Users } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getUser } from "@/lib/auth";
import EventVisual from "@/components/EventVisual";
import EventCard from "@/components/EventCard";
import BookingBox from "@/components/BookingBox";
import { formatDateLong, formatTime } from "@/lib/format";
export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: {params: Promise<{slug:string}>}): Promise<Metadata> {
  const {slug}=await params;
  const event=await prisma.event.findUnique({where:{slug},select:{title:true,description:true,status:true}});
  if(!event||event.status!=="PUBLISHED")return {title:"Event not found"};
  return {title:event.title,description:event.description.slice(0,150)};
}
export default async function EventDetails({ params }: { params: Promise<{slug:string}> }) {
  const {slug}=await params;
  const [event,user]=await Promise.all([prisma.event.findUnique({where:{slug},include:{organizer:{select:{name:true}}}}),getUser()]);
  if(!event||event.status!=="PUBLISHED")notFound();
  const related=await prisma.event.findMany({where:{status:"PUBLISHED",startsAt:{gt:new Date()},category:event.category,id:{not:event.id}},take:3,orderBy:{startsAt:"asc"}});
  return <div className="detail-page"><div className="container"><Link className="back-link" href="/events"><ArrowLeft size={17}/> Back to all events</Link>
    <div className="detail-hero"><EventVisual imageKey={event.imageKey} className="detail-cover"><span className="detail-cover-category">{event.category}</span></EventVisual></div>
    <div className="detail-grid"><div className="detail-main"><div className="eyebrow"><span className="eyebrow-dot"/> THE EXPERIENCE</div><h1>{event.title}</h1><p className="detail-lead">{event.description.split(". ")[0]}.</p>
      <div className="detail-information"><div><span><CalendarDays size={21}/></span><div><small>Date & time</small><strong>{formatDateLong(event.startsAt)}</strong><p>{formatTime(event.startsAt)} – {formatTime(event.endsAt)} (Poland time)</p></div></div><div><span><MapPin size={21}/></span><div><small>Location</small><strong>{event.venue}</strong><p>{event.address}, {event.city}</p></div></div><div><span><Users size={21}/></span><div><small>Hosted by</small><strong>{event.organizer.name}</strong><p>Gatherly community organizer</p></div></div></div>
      <section className="detail-section"><h2>About this event <Sparkles size={23}/></h2>{event.description.split(/\n\n+/).map((p,i)=><p key={i}>{p}</p>)}</section>
      <section className="detail-section detail-what"><h2>Good to know</h2><div><span><ShieldCheck size={20}/></span><p>Reservations are free of transaction fees. This is a demo: no real payment is collected.</p></div><div><span><Clock3 size={20}/></span><p>You can cancel your reservation before the event starts and the tickets will be released.</p></div></section>
    </div><aside className="detail-side"><BookingBox id={event.id} available={event.availableSeats} priceCents={event.priceCents} isLoggedIn={Boolean(user)} isOrganizer={user?.role==="ORGANIZER"}/><div className="detail-aside-help">Questions about the event? <strong>Hosted by {event.organizer.name}</strong></div></aside></div>
    {related.length>0&&<section className="related-events"><div className="section-head"><div><div className="eyebrow"><span className="eyebrow-dot"/> KEEP EXPLORING</div><h2>You might also <em>like.</em></h2></div><Link href="/events" className="btn btn-outline">All events</Link></div><div className="event-grid">{related.map(e=><EventCard key={e.id} event={e}/>)}</div></section>}
  </div></div>;
}
