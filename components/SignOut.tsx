"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { LogOut } from "lucide-react";
export default function SignOut() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return <button className="menu-action" disabled={busy} onClick={async () => {
    setBusy(true);
    try { const res = await fetch("/api/auth/logout", { method: "POST" }); if (res.ok) { router.push("/"); router.refresh(); } }
    finally { setBusy(false); }
  }}><LogOut size={16} /> {busy ? "Signing out..." : "Sign out"}</button>;
}
