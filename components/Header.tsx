import Link from "next/link";
import { ArrowUpRight, CalendarDays, Menu, Ticket } from "lucide-react";
import { getUser } from "@/lib/auth";
import Logo from "@/components/Logo";
import SignOut from "@/components/SignOut";
export default async function Header() {
  const user = await getUser();
  return <header className="site-header">
    <div className="container header-inner">
      <Logo />
      <nav className="desktop-nav" aria-label="Main navigation">
        <Link href="/events">Explore events</Link>
        <Link href="/how-it-works">How it works</Link>
        <Link href="/organizer">For organizers</Link>
      </nav>
      <div className="header-actions">
        {user ? <>
          <Link href="/bookings" className="header-bookings"><Ticket size={17} /> My tickets</Link>
          {user.role === "ORGANIZER" && <Link href="/organizer" className="header-bookings"><CalendarDays size={17} /> Dashboard</Link>}
          <div className="user-menu"><span className="avatar">{user.name[0]?.toUpperCase()}</span><div className="user-menu-popup"><span className="menu-identity">{user.name}<small>{user.email}</small></span><Link href="/bookings">My bookings</Link>{user.role === "ORGANIZER" && <Link href="/organizer">Organizer dashboard</Link>}<SignOut /></div></div>
        </> : <><Link href="/auth" className="login-link">Log in</Link><Link href="/auth?mode=register" className="btn btn-dark btn-small">Join the community <ArrowUpRight size={16} /></Link></>}
      </div>
      <details className="mobile-menu"><summary aria-label="Open menu"><Menu size={23} /></summary><nav className="mobile-menu-panel"><Link href="/events">Explore events</Link><Link href="/how-it-works">How it works</Link><Link href="/organizer">For organizers</Link>{user ? <><Link href="/bookings">My tickets</Link><SignOut /></> : <Link href="/auth">Log in / Sign up</Link>}</nav></details>
    </div>
  </header>;
}
