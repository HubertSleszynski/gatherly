"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
export default function CancelBooking({ id }: { id: string }) {
  const router = useRouter(); const [busy, setBusy] = useState(false); const [error, setError] = useState("");
  return <span className="cancel-control"><button className="btn-text-danger" disabled={busy} onClick={async () => {
    if (!window.confirm("Cancel this reservation and release the tickets?")) return;
    setBusy(true); setError("");
    try { const response = await fetch(`/api/bookings/${id}/cancel`, { method: "POST" }); const data = await response.json();
      if (!response.ok) { setError(data.error ?? "Could not cancel booking."); return; } router.refresh();
    } catch { setError("Could not reach the server."); } finally { setBusy(false); }
  }}>{busy ? "Cancelling..." : "Cancel reservation"}</button>{error && <span className="inline-error">{error}</span>}</span>;
}
