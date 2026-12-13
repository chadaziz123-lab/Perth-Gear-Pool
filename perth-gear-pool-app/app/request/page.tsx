import Link from "next/link";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getProfile } from "@/lib/supabase/server";
import { GEAR } from "@/lib/gear";
export const dynamic = "force-dynamic";

async function createRequest(formData: FormData) {
  "use server";
  const { supabase, user, profile } = await getProfile();
  if (!user || !profile?.approved) redirect("/request?error=not-approved");
  const start = String(formData.get("start")), end = String(formData.get("end"));
  const days = (new Date(end).getTime() - new Date(start).getTime()) / 86400000 + 1;
  if (!(days >= 1 && days <= 7)) redirect("/request?error=too-long");
  const { error } = await supabase.from("booking_requests").insert({
    member_id: user.id, gear_slug: String(formData.get("gear")),
    start_date: start, end_date: end, note: String(formData.get("note") || ""),
  });
  if (error) redirect("/request?error=failed");
  revalidatePath("/request"); redirect("/request?sent=1");
}
async function cancelRequest(formData: FormData) {
  "use server";
  const { supabase } = await getProfile();
  await supabase.from("booking_requests").update({ status: "cancelled" }).eq("id", String(formData.get("id")));
  revalidatePath("/request");
}

export default async function RequestPage({ searchParams }: { searchParams: Promise<{ gear?: string; sent?: string; error?: string }> }) {
  const sp = await searchParams;
  const { supabase, user, profile } = await getProfile();
  if (!user) return (<div className="box" style={{background:"#fff",borderRadius:20,padding:26,maxWidth:520,margin:"24px auto"}}>
    <h1>Request a booking</h1><p className="note">Log in first, then send your request here. Admin approves every request.</p>
    <p><Link className="btn green" href="/login">Log in</Link>{" "}<Link className="btn ghost" href="/signup">Create account</Link></p></div>);
  if (!profile?.approved) return (<><h1>Request a booking</h1>
    <p className="note">Your account is waiting for admin approval. Once admin approves you, you can send booking requests here.</p></>);
  const { data: mine } = await supabase.from("booking_requests").select("*")
    .eq("member_id", user.id).order("created_at", { ascending: false });
  const name = (slug: string) => GEAR.find(g => g.slug === slug)?.name ?? slug;
  return (<>
    <h1>Request a booking</h1>
    {sp.sent && <p className="ok">Request sent. Admin will review it and it will show on the calendar once approved.</p>}
    {sp.error === "too-long" && <p className="err">Bookings are max 7 days. Longer needs approval from every other owner first.</p>}
    {sp.error === "failed" && <p className="err">Something went wrong sending that. Try again.</p>}
    <form className="box" action={createRequest}>
      <label>Gear<select name="gear" defaultValue={sp.gear ?? GEAR[0].slug}>
        {GEAR.map(g => <option key={g.slug} value={g.slug}>{g.name}</option>)}</select></label>
      <label>Pickup date<input name="start" type="date" required /></label>
      <label>Return date<input name="end" type="date" required /></label>
      <label>Note for admin (optional)<textarea name="note" rows={3} /></label>
      <p className="note" style={{margin:0}}>Max 7 days per booking. First in, first served.</p>
      <button className="btn green" type="submit">Send request</button>
    </form>
    <h2>Your requests</h2>
    {!mine?.length ? <p className="note">No requests yet.</p> : (
      <table><thead><tr><th>Gear</th><th>Dates</th><th>Status</th><th></th></tr></thead>
      <tbody>{mine.map(r => (
        <tr key={r.id}><td>{name(r.gear_slug)}</td><td>{r.start_date} → {r.end_date}</td>
        <td className={`pill ${r.status}`}>{r.status}</td>
        <td>{r.status === "pending" && <form action={cancelRequest}>
          <input type="hidden" name="id" value={r.id} />
          <button className="btn ghost small" type="submit">Cancel</button></form>}</td></tr>
      ))}</tbody></table>)}
  </>);
}
