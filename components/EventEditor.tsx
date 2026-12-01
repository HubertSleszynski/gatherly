"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, ArrowRight, CheckCircle2, Image as ImageIcon, LoaderCircle } from "lucide-react";
import Link from "next/link";
import { CATEGORIES, CITIES, IMAGE_KEYS, EVENT_IMAGES } from "@/lib/constants";
import EventVisual from "@/components/EventVisual";

type EditEvent = {
  id: string; title: string; description: string; category: string; city: string; venue: string; address: string;
  startsAt: string; endsAt: string; capacity: number; availableSeats: number; priceCents: number;
  imageKey: string; status: "DRAFT" | "PUBLISHED";
};
function toLocalInput(iso: string) { const date = new Date(iso); return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0,16); }
function newDateInput(days: number) { const d = new Date(); d.setDate(d.getDate()+days); d.setHours(18,0,0,0); return toLocalInput(d.toISOString()); }
export default function EventEditor({ event }: { event?: EditEvent }) {
  const router = useRouter();
  const [form, setForm] = useState({
    title: event?.title ?? "", description: event?.description ?? "", category: event?.category ?? CATEGORIES[0],
    city: event?.city ?? CITIES[0], venue: event?.venue ?? "", address: event?.address ?? "",
    startsAt: event ? toLocalInput(event.startsAt) : newDateInput(14),
    endsAt: event ? toLocalInput(event.endsAt) : newDateInput(14).replace("18:00", "21:00"),
    capacity: event?.capacity ?? 100, price: event ? event.priceCents / 100 : 0,
    imageKey: event?.imageKey ?? "music", status: event?.status ?? "DRAFT" as "DRAFT" | "PUBLISHED",
  });
  const [busy, setBusy] = useState(false); const [error, setError] = useState("");
  function update<K extends keyof typeof form>(key: K, value: (typeof form)[K]) { setForm(v=>({ ...v, [key]: value })); }
  async function removeDraft() {
    if (!event || !window.confirm("Permanently delete this draft event?")) return;
    setBusy(true); setError("");
    try {
      const response = await fetch(`/api/organizer/events/${event.id}`, { method: "DELETE" });
      const data = await response.json();
      if (!response.ok) { setError(data.error ?? "Could not delete draft."); return; }
      router.push("/organizer"); router.refresh();
    } catch { setError("Connection error. Try again."); }
    finally { setBusy(false); }
  }
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setError("");
    try {
      const payload = { ...form, capacity: Number(form.capacity), priceCents: Math.round(Number(form.price) * 100),
        startsAt: new Date(form.startsAt).toISOString(), endsAt: new Date(form.endsAt).toISOString(), price: undefined };
      const url = event ? `/api/organizer/events/${event.id}` : "/api/organizer/events";
      const res = await fetch(url, { method: event ? "PATCH" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const data = await res.json(); if (!res.ok) { setError(data.error ?? "Could not save event."); return; }
      router.push("/organizer"); router.refresh();
    } catch { setError("Invalid dates or connection error. Please check the form."); }
    finally { setBusy(false); }
  }
  return <form className="editor-layout" onSubmit={submit}>
    <div className="editor-main">
      <section className="editor-section"><div className="editor-section-title"><span className="section-step">01</span><div><h2>The essentials</h2><p>Tell people what makes your event special.</p></div></div>
        <div className="form-grid"><label className="span-2">Event name<input required minLength={5} maxLength={110} value={form.title} placeholder="e.g. Creative Mornings: Design Edition" onChange={e=>update("title",e.target.value)} /></label>
        <label>Category<select value={form.category} onChange={e=>update("category",e.target.value)}>{CATEGORIES.map(c=><option key={c}>{c}</option>)}</select></label>
        <label>City<select value={form.city} onChange={e=>update("city",e.target.value)}>{CITIES.map(c=><option key={c}>{c}</option>)}</select></label>
        <label className="span-2">Description <span className="field-hint">Minimum 50 characters</span><textarea required rows={6} minLength={50} maxLength={5000} value={form.description} placeholder="What's happening? Who is it for? What can attendees expect?" onChange={e=>update("description",e.target.value)}/></label></div>
      </section>
      <section className="editor-section"><div className="editor-section-title"><span className="section-step">02</span><div><h2>When & where</h2><p>Set a date and a place worth showing up for.</p></div></div>
        <div className="form-grid"><label>Start date & time<input required type="datetime-local" value={form.startsAt} onChange={e=>update("startsAt",e.target.value)}/></label><label>End date & time<input required type="datetime-local" value={form.endsAt} onChange={e=>update("endsAt",e.target.value)}/></label><label>Venue name<input required minLength={3} value={form.venue} placeholder="e.g. The Culture House" onChange={e=>update("venue",e.target.value)}/></label><label>Street address<input required minLength={5} value={form.address} placeholder="Street, number, city" onChange={e=>update("address",e.target.value)}/></label></div>
      </section>
      <section className="editor-section"><div className="editor-section-title"><span className="section-step">03</span><div><h2>Tickets & publishing</h2><p>Control attendance and decide when to go live.</p></div></div>
        <div className="form-grid"><label>Maximum capacity<input required type="number" min={event ? event.capacity - event.availableSeats : 1} max={100000} value={form.capacity} onChange={e=>update("capacity",Number(e.target.value))}/></label><label>Price per ticket (PLN)<input required type="number" min={0} max={1000000} step="0.01" value={form.price} onChange={e=>update("price",Number(e.target.value))}/></label><label className="span-2">Visibility<select value={form.status} onChange={e=>update("status",e.target.value as "DRAFT"|"PUBLISHED")}><option value="DRAFT">Draft — only you can see it</option><option value="PUBLISHED">Published — visible to everyone</option></select></label></div>
        <p className="editor-hint"><CheckCircle2 size={16}/> You can save as a draft and publish whenever you're ready. Existing reservations are preserved when editing capacity.</p>
      </section>
      {error && <div role="alert" className="alert alert-error">{error}</div>}
      <div className="editor-actions"><div className="editor-actions-left"><Link className="btn btn-outline" href="/organizer"><ArrowLeft size={17}/> Cancel</Link>{event?.status === "DRAFT" && <button type="button" className="btn btn-danger-outline" disabled={busy} onClick={removeDraft}>Delete draft</button>}</div><button className="btn btn-accent" disabled={busy} type="submit">{busy ? <LoaderCircle className="spin" size={18}/> : null}{event ? "Save changes" : "Create event"}<ArrowRight size={18}/></button></div>
    </div>
    <aside className="editor-aside"><div className="editor-preview"><div className="editor-preview-title"><ImageIcon size={18}/> Cover image</div><EventVisual imageKey={form.imageKey} className="editor-preview-visual"/><p>Select a mood for your event. Images are sourced from Unsplash.</p><div className="image-grid">{IMAGE_KEYS.map(key=><button key={key} type="button" onClick={()=>update("imageKey",key)} aria-label={`Choose ${key} photo`} title={key} className={`image-choice ${form.imageKey === key ? "active" : ""}`} style={{ backgroundImage: `url(${EVENT_IMAGES[key]})` }}>{form.imageKey === key && <CheckCircle2 size={20}/>}</button>)}</div></div></aside>
  </form>;
}
