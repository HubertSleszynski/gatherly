import type { Metadata } from "next";
import { Prisma } from "@prisma/client";
import { ArrowUpRight, Search, SlidersHorizontal } from "lucide-react";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { CATEGORIES, CITIES } from "@/lib/constants";
import EventCard from "@/components/EventCard";
export const metadata: Metadata = { title: "Explore events", description: "Find concerts, meetups, workshops, exhibitions and more with Gatherly." };
export const dynamic = "force-dynamic";
type Query = { q?: string; category?: string; city?: string; price?: string; sort?: string };
export default async function EventsPage({ searchParams }: { searchParams: Promise<Query> }) {
  const p = await searchParams;
  const q = typeof p.q === "string" ? p.q.trim().slice(0,80) : "";
  const category = CATEGORIES.find(x=>x===p.category);
  const city = CITIES.find(x=>x===p.city);
  const price = p.price === "free" ? "free" : p.price === "paid" ? "paid" : "";
  const sort = p.sort === "price" ? "price" : p.sort === "latest" ? "latest" : "soon";
  const where: Prisma.EventWhereInput = {
    status: "PUBLISHED", startsAt: { gt: new Date() },
    ...(category ? {category} : {}), ...(city ? {city} : {}),
    ...(price === "free" ? {priceCents:0} : price === "paid" ? {priceCents:{gt:0}} : {}),
    ...(q ? { OR: [{title:{contains:q,mode:"insensitive"}}, {venue:{contains:q,mode:"insensitive"}}, {city:{contains:q,mode:"insensitive"}}] } : {}),
  };
  const events = await prisma.event.findMany({ where, orderBy: sort === "price" ? [{priceCents:"asc"},{startsAt:"asc"}] : sort === "latest" ? [{createdAt:"desc"}] : [{startsAt:"asc"}] });
  return <div className="page-bg"><section className="listing-hero"><div className="container"><div className="eyebrow"><span className="eyebrow-dot"/> WHERE WILL YOU GO NEXT?</div><h1>Find your next<br/><em>great story.</em></h1><p>From small gatherings to big nights out. There's something for every kind of curious.</p></div></section>
    <section className="listing-content"><div className="container"><form action="/events" method="get" className="filters-form"><div className="search-field"><Search size={19}/><input name="q" defaultValue={q} placeholder="Search events, places, venues..." aria-label="Search events" /></div>
      <div className="filter-row"><label><SlidersHorizontal size={17}/><select name="category" defaultValue={category ?? ""} aria-label="Category"><option value="">All categories</option>{CATEGORIES.map(c=><option key={c} value={c}>{c}</option>)}</select></label>
        <label><select name="city" defaultValue={city ?? ""} aria-label="City"><option value="">All cities</option>{CITIES.map(c=><option key={c} value={c}>{c}</option>)}</select></label>
        <label><select name="price" defaultValue={price} aria-label="Price"><option value="">Any price</option><option value="free">Free</option><option value="paid">Paid</option></select></label>
        <label className="sort-select"><select name="sort" defaultValue={sort} aria-label="Sort"><option value="soon">Date: soonest</option><option value="latest">Recently added</option><option value="price">Price: lowest</option></select></label><button className="btn btn-dark" type="submit">Find events <ArrowUpRight size={17}/></button></div>
    </form><div className="results-header"><h2>{q || category || city ? "Your matches" : "All upcoming events"}</h2><span>{events.length} {events.length === 1 ? "event" : "events"} found</span></div>
    {events.length ? <div className="event-grid">{events.map(event=><EventCard key={event.id} event={event}/>)}</div> : <div className="empty-state"><Search size={32}/><h3>No events match your search.</h3><p>Try changing your filters or explore everything happening near you.</p><Link href="/events" className="btn btn-dark">Clear filters <ArrowUpRight size={17}/></Link></div>}
    </div></section></div>;
}
