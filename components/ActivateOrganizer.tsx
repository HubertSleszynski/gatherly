"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
export default function ActivateOrganizer() {
  const router = useRouter(); const [busy, setBusy] = useState(false); const [error, setError] = useState("");
  return <div><button disabled={busy} className="btn btn-accent" onClick={async () => {
    setBusy(true);
    try { const res = await fetch("/api/organizer/activate", { method: "POST" }); const data = await res.json(); if (!res.ok) { setError(data.error ?? "Could not enable hosting."); return; } router.refresh(); }
    catch { setError("Connection error."); } finally { setBusy(false); }
  }}>{busy ? "Creating your space..." : "Become an organizer"} <ArrowUpRight size={18}/></button>{error && <p className="inline-error">{error}</p>}</div>;
}
