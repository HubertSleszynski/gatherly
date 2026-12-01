import Link from "next/link";
import { ArrowUpRight, Heart } from "lucide-react";
import Logo from "@/components/Logo";
export default function Footer() {
  return <footer className="footer"><div className="container">
    <div className="footer-top"><div><Logo light /><p>Real people. Real experiences.<br/>Unforgettable moments.</p></div><div className="footer-links"><div><strong>Explore</strong><Link href="/events">All events</Link><Link href="/events?category=Music">Music & nightlife</Link><Link href="/events?category=Tech">Tech & business</Link></div><div><strong>Gatherly</strong><Link href="/how-it-works">How it works</Link><Link href="/organizer">Host an event <ArrowUpRight size={14} /></Link><Link href="/auth">Your account</Link></div></div></div>
    <div className="footer-bottom"><span>© {new Date().getFullYear()} Gatherly. A portfolio demo project.</span><span>Made for the moments that matter <Heart size={14} fill="currentColor" /></span></div>
  </div></footer>;
}
