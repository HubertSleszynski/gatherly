import Link from "next/link";
import { ArrowRight, ArrowUpRight, CalendarCheck2, Compass, MapPin, MoveUpRight, Sparkles, Ticket, UsersRound } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { CATEGORIES } from "@/lib/constants";
import EventCard from "@/components/EventCard";
import EventVisual from "@/components/EventVisual";
import DemoButton from "@/components/DemoButton";
import { formatDate, formatPrice } from "@/lib/format";

export const dynamic = "force-dynamic";
export default async function Home() {
  const events = await prisma.event.findMany({ where: { status: "PUBLISHED", startsAt: { gt: new Date() } }, orderBy: { startsAt: "asc" }, take: 6 });
  const highlighted = events[0];
  const categoryIcons: Record<string, string> = { Music: "♫", Tech: "⌘", "Art & Culture": "✳", "Food & Drink": "◓", Wellness: "✺", Business: "↗", Community: "◎" };
  return <>
    <section className="hero"><div className="container hero-grid"><div className="hero-content">
      <div className="eyebrow hero-eyebrow"><span className="eyebrow-dot"/> THE WORLD IS BETTER TOGETHER</div>
      <h1>Make room<br/>for <span className="hero-outline">more</span><br/><em>moments.</em></h1>
      <p>Some memories start with a simple yes. Discover extraordinary events, meet your people, and say yes to what's next.</p>
      <div className="hero-actions"><Link href="/events" className="btn btn-accent btn-large">Explore events <ArrowUpRight size={20}/></Link><Link href="/organizer" className="hero-text-link">Host an event <ArrowRight size={19}/></Link></div>
      <div className="hero-social"><div className="avatar-stack"><span>ML</span><span>AK</span><span>JS</span><span>+8</span></div><div><strong>Make every moment count</strong><small>Find your next reason to get together.</small></div></div>
    </div><div className="hero-media"><div className="hero-visual-wrap"><EventVisual imageKey="music" className="hero-visual"/><div className="hero-media-overlay"><span>DON'T JUST SCROLL. GO.</span><span className="hero-media-spark">✳</span></div></div>
      <div className="hero-float-card"><span className="float-icon"><Ticket size={22}/></span><div><strong>Your next adventure</strong><small>is just one ticket away</small></div><span className="float-arrow"><ArrowUpRight size={18}/></span></div>
      <div className="hero-orbit">GOOD PEOPLE · GOOD TIMES · GOOD STORIES ·</div>
    </div></div></section>
    <section className="ticker"><div className="container ticker-inner"><span>LESS SCROLLING</span><i>✳</i><span>MORE LIVING</span><i>✳</i><span>REAL CONNECTIONS</span><i>✳</i><span>UNFORGETTABLE EXPERIENCES</span></div></section>
    <section className="section events-section"><div className="container"><div className="section-head"><div><div className="eyebrow"><span className="eyebrow-dot"/> CURATED FOR THE CURIOUS</div><h2>Good times, <em>ahead.</em></h2><p>Discover what's happening, find what moves you.</p></div><Link href="/events" className="btn btn-outline">See all events <ArrowUpRight size={17}/></Link></div>
      {events.length ? <div className="event-grid">{events.map(event=><EventCard key={event.id} event={event}/>)}</div> : <div className="empty-state"><Compass size={30}/><h3>Something good is coming.</h3><p>Run the seed command to add demo events, or create your own as an organizer.</p><Link className="btn btn-dark" href="/organizer">Start hosting <ArrowUpRight size={17}/></Link></div>}
    </div></section>
    <section className="category-section"><div className="container"><div className="section-head"><div><div className="eyebrow"><span className="eyebrow-dot"/> FIND YOUR THING</div><h2>Follow your <em>curiosity.</em></h2></div></div><div className="category-grid">{CATEGORIES.map((category,i)=><Link key={category} className={`category-card category-${i}`} href={`/events?category=${encodeURIComponent(category)}`}><span className="category-symbol">{categoryIcons[category]}</span><span>{category}</span><ArrowUpRight size={22}/></Link>)}</div></div></section>
    <section className="moment-section"><div className="container moment-layout"><div className="moment-photos"><EventVisual imageKey="community" className="moment-photo-main"/><EventVisual imageKey="food" className="moment-photo-small"/><span className="moment-sun">✳</span></div><div className="moment-copy"><div className="eyebrow"><span className="eyebrow-dot"/> BETTER TOGETHER</div><h2>Life happens<br/><em>out there.</em></h2><p>There are the days you remember, and the days that made you feel alive. We're here to make more of the second kind.</p><div className="moment-features"><div><span><Compass size={21}/></span><div><strong>Discover something new</strong><p>Unexpected finds, just around the corner.</p></div></div><div><span><CalendarCheck2 size={21}/></span><div><strong>Book in a few clicks</strong><p>Simple reservations, zero unnecessary hassle.</p></div></div><div><span><UsersRound size={21}/></span><div><strong>Come as you are</strong><p>Every great connection starts somewhere.</p></div></div></div><Link href="/how-it-works" className="btn btn-dark">How Gatherly works <MoveUpRight size={19}/></Link></div></div></section>
    <section className="featured-banner"><div className="container featured-inner"><div><div className="eyebrow eyebrow-light">THE STAGE IS YOURS</div><h2>Have something<br/><em>worth sharing?</em></h2><p>From intimate workshops to unforgettable festivals. Gather your people and turn an idea into an experience.</p><div className="featured-actions"><Link href="/organizer" className="btn btn-accent btn-large">Create an event <ArrowUpRight size={19}/></Link><DemoButton role="organizer" className="btn btn-ghost-light"/></div></div><div className="featured-art"><div className="featured-art-frame"><EventVisual imageKey="tech" className="featured-art-photo"/>{highlighted && <div className="featured-ticket"><small>UP NEXT</small><strong>{highlighted.title}</strong><span><MapPin size={13}/> {highlighted.city} · {formatDate(highlighted.startsAt)}</span><b>{formatPrice(highlighted.priceCents)}</b></div>}</div><span className="featured-art-star">✳</span></div></div></section>
  </>;
}
