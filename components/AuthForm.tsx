"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Eye, EyeOff, LoaderCircle, Mail, LockKeyhole, UserRound } from "lucide-react";
import DemoButton from "@/components/DemoButton";
export default function AuthForm({ initialMode, returnTo }: { initialMode: "login" | "register"; returnTo: string }) {
  const router = useRouter();
  const [mode, setMode] = useState(initialMode);
  const [name, setName] = useState(""); const [email, setEmail] = useState(""); const [password, setPassword] = useState("");
  const [show, setShow] = useState(false); const [busy, setBusy] = useState(false); const [error, setError] = useState("");
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setError("");
    try {
      const res = await fetch(`/api/auth/${mode}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, email, password }) });
      const data = await res.json();
      if (!res.ok) { setError(data.error ?? "Something went wrong."); return; }
      router.push(returnTo); router.refresh();
    } catch { setError("We couldn't reach the server. Try again."); }
    finally { setBusy(false); }
  }
  return <div className="auth-panel"><div className="eyebrow"><span className="eyebrow-dot" /> GOOD TO HAVE YOU HERE</div><h1>{mode === "login" ? <>Welcome<br/><em>back.</em></> : <>The good stuff<br/><em>starts here.</em></>}</h1><p className="auth-subtitle">{mode === "login" ? "Your next great experience is waiting." : "Join the community and start making memories."}</p>
    <div className="auth-tabs"><button className={mode === "login" ? "selected" : ""} onClick={() => { setMode("login"); setError(""); }}>Log in</button><button className={mode === "register" ? "selected" : ""} onClick={() => { setMode("register"); setError(""); }}>Create account</button></div>
    <form className="auth-form" onSubmit={submit}>
      {mode === "register" && <label>Full name <span className="field-icon"><UserRound size={18}/></span><input required minLength={2} maxLength={70} autoComplete="name" placeholder="Your full name" value={name} onChange={e=>setName(e.target.value)} /></label>}
      <label>Email address <span className="field-icon"><Mail size={18}/></span><input required type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={e=>setEmail(e.target.value)} /></label>
      <label>Password <span className="field-icon"><LockKeyhole size={18}/></span><input required type={show ? "text" : "password"} minLength={mode === "register" ? 8 : 1} autoComplete={mode === "register" ? "new-password" : "current-password"} placeholder={mode === "register" ? "At least 8 characters" : "Enter your password"} value={password} onChange={e=>setPassword(e.target.value)} /><button type="button" className="password-toggle" aria-label={show ? "Hide password" : "Show password"} onClick={() => setShow(v=>!v)}>{show ? <EyeOff size={17}/> : <Eye size={17}/>}</button></label>
      {error && <div role="alert" className="alert alert-error">{error}</div>}
      <button className="btn btn-accent btn-wide" disabled={busy} type="submit">{busy ? <LoaderCircle className="spin" size={19}/> : null}{mode === "login" ? "Log in" : "Create my account"}<ArrowRight size={18}/></button>
    </form>
    <div className="auth-separator"><span>or take a look around</span></div><div className="demo-options"><DemoButton role="attendee" className="btn btn-outline"/><DemoButton role="organizer" className="btn btn-outline"/></div>
    <p className="auth-policy">This is a portfolio demo. Do not use a password you use elsewhere. <Link href="/how-it-works">Learn more</Link>.</p>
  </div>;
}
