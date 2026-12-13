import Link from "next/link";
import { getProfile } from "@/lib/supabase/server";
export default async function Nav() {
  const { user, profile } = await getProfile();
  return (
    <header><nav>
      <Link className="brand" href="/">PERTH HIKING GEAR POOL</Link>
      <Link className="tab" href="/how-it-works">How it works</Link>
      <Link className="tab" href="/gear">The gear</Link>
      <Link className="tab" href="/calendar">Calendar</Link>
      <Link className="tab" href="/request">Request a booking</Link>
      {profile?.role === "admin" && <Link className="tab" href="/admin">Admin</Link>}
      {user
        ? <form action="/auth/signout" method="post"><button className="btn small" type="submit">Log out</button></form>
        : <Link className="btn small" href="/login">Log in</Link>}
    </nav></header>
  );
}
