"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowUpRight, LoaderCircle } from "lucide-react";
export default function DemoButton({ role, className = "btn btn-outline" }: { role: "attendee" | "organizer"; className?: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  return <span className="demo-control"><button className={className} disabled={busy} onClick={async () => {
    setBusy(true); setError("");
    try {
      const response = await fetch("/api/auth/demo", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ role }) });
      const data = await response.json();
      if (!response.ok) { setError(data.error ?? "Demo unavailable."); return; }
      router.push(role === "organizer" ? "/organizer" : "/bookings"); router.refresh();
    } catch { setError("Could not connect to the server."); }
    finally { setBusy(false); }
  }}>{busy ? <LoaderCircle size={17} className="spin" /> : <ArrowUpRight size={17} />} Try {role} demo</button>{error && <small className="inline-error">{error}</small>}</span>;
}
