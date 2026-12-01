"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Minus, Plus, ShieldCheck, Ticket } from "lucide-react";
import { formatPrice } from "@/lib/format";
export default function BookingBox({ id, available, priceCents, isLoggedIn, isOrganizer }: { id: string; available: number; priceCents: number; isLoggedIn: boolean; isOrganizer: boolean }) {
  const router = useRouter();
  const [qty, setQty] = useState(1);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const soldOut = available === 0;
  async function book() {
    if (!isLoggedIn) { router.push(`/auth?next=${encodeURIComponent(window.location.pathname)}`); return; }
    setBusy(true); setError("");
    try {
      const res = await fetch("/api/bookings", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ eventId: id, quantity: qty }) });
      const data = await res.json();
      if (!res.ok) { setError(data.error ?? "Booking failed."); router.refresh(); return; }
      router.push("/bookings?success=1"); router.refresh();
    } catch { setError("Connection error. Please try again."); }
    finally { setBusy(false); }
  }
  return <div className="booking-box"><div className="booking-box-top"><span>Tickets</span><span className="booking-secure"><ShieldCheck size={15} /> Secure reservation</span></div>
    <div className="booking-price">{formatPrice(priceCents)} <span>/ ticket</span></div>
    <div className="booking-availability"><span className={soldOut ? "dot dot-red" : "dot"}/>{soldOut ? "This event is sold out" : available <= 15 ? `Only ${available} tickets remaining` : `${available} tickets available`}</div>
    <div className="booking-quantity"><div><strong>General admission</strong><small>One ticket per person</small></div><div className="qty-stepper"><button aria-label="Remove ticket" disabled={qty === 1 || busy} onClick={() => setQty((v) => Math.max(1, v - 1))}><Minus size={15} /></button><strong>{qty}</strong><button aria-label="Add ticket" disabled={qty >= Math.min(6, available) || busy} onClick={() => setQty((v) => Math.min(6, available, v + 1))}><Plus size={15} /></button></div></div>
    <div className="booking-total"><span>Total</span><strong>{formatPrice(priceCents * qty)}</strong></div>
    <button className="btn btn-accent btn-wide" disabled={soldOut || busy || (isOrganizer && false)} onClick={book}><Ticket size={18}/>{busy ? "Reserving..." : soldOut ? "Sold out" : isLoggedIn ? "Reserve my spot" : "Log in to reserve"}<ArrowRight size={18}/></button>
    {error && <div role="alert" className="alert alert-error">{error}</div>}
    <p className="booking-note">No payment required. This is a demonstration platform with simulated reservations.</p>
  </div>;
}
