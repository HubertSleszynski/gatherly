import Link from "next/link";
import { ArrowUpRight, Compass } from "lucide-react";
export default function NotFound(){return <div className="container not-found"><Compass size={48}/><span>404 — NOT HERE</span><h1>Looks like you took<br/><em>the scenic route.</em></h1><p>The page you're looking for isn't around. But your next adventure is.</p><Link href="/events" className="btn btn-accent">Discover events <ArrowUpRight size={18}/></Link></div>}
