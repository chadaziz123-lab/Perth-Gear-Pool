import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { GEAR } from "@/lib/gear";
export const dynamic = "force-dynamic";
export default async function CalendarPage({ searchParams }: { searchParams: Promise<{ m?: string }> }) {
  const { m } = await searchParams;
  const now = new Date();
  const base = m ? new Date(m + "-01T00:00:00") : new Date(now.getFullYear(), now.getMonth(), 1);
  const year = base.getFullYear(), month = base.getMonth();
  const first = new Date(year, month, 1);
  const startOffset = (first.getDay() + 6) % 7; // Monday first
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: (Date | null)[] = [
    ...Array(startOffset).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => new Date(year, month, i + 1)),
  ];
  while (cells.length % 7) cells.push(null);
  const fmt = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
  const prev = fmt(new Date(year, month - 1, 1)), next = fmt(new Date(year, month + 1, 1));
  const supabase = await createClient();
  const { data: bookings } = await supabase.from("booking_requests")
    .select("gear_slug,start_date,end_date").eq("status", "approved")
    .lte("start_date", `${fmt(new Date(year, month + 1, 1))}-01`)
    .gte("end_date", `${fmt(first)}-01`);
  const name = (slug: string) => GEAR.find(g => g.slug === slug)?.name ?? slug;
  const iso = (d: Date) => d.toISOString().slice(0, 10);
  return (<>
    <div className="cal-head">
      <h2>{first.toLocaleString("en-AU", { month: "long", year: "numeric" })}</h2>
      <Link className="btn ghost small" href={`/calendar?m=${prev}`}>← Prev</Link>
      <Link className="btn ghost small" href={`/calendar?m=${next}`}>Next →</Link>
    </div>
    <div className="cal">
      {["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map(d => <div className="dow" key={d}>{d}</div>)}
      {cells.map((d, i) => (
        <div key={i} className={`day${d ? "" : " out"}${d && iso(d) === iso(now) ? " today" : ""}`}>
          {d && <><span className="num">{d.getDate()}</span>
            {(bookings ?? []).filter(b => b.start_date <= iso(d) && b.end_date >= iso(d))
              .map((b, j) => <span className="booking" key={j}>{name(b.gear_slug)}</span>)}
          </>}
        </div>
      ))}
    </div>
    <p className="note" style={{marginTop:16}}>Approved bookings show here. First in, first served.</p>
  </>);
}
