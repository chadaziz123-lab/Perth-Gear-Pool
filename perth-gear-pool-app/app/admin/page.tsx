import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getProfile } from "@/lib/supabase/server";
import { GEAR } from "@/lib/gear";
export const dynamic = "force-dynamic";

async function decide(formData: FormData) {
  "use server";
  const { supabase, profile } = await getProfile();
  if (profile?.role !== "admin") redirect("/");
  await supabase.from("booking_requests")
    .update({ status: String(formData.get("status")) }).eq("id", String(formData.get("id")));
  revalidatePath("/admin"); revalidatePath("/calendar");
}
async function approveMember(formData: FormData) {
  "use server";
  const { supabase, profile } = await getProfile();
  if (profile?.role !== "admin") redirect("/");
  await supabase.from("profiles").update({ approved: true }).eq("id", String(formData.get("id")));
  revalidatePath("/admin");
}

export default async function AdminPage() {
  const { supabase, profile } = await getProfile();
  if (profile?.role !== "admin") redirect("/");
  const [{ data: requests }, { data: members }] = await Promise.all([
    supabase.from("booking_requests").select("*, profiles(display_name)")
      .order("created_at", { ascending: false }),
    supabase.from("profiles").select("*").order("created_at"),
  ]);
  const name = (slug: string) => GEAR.find(g => g.slug === slug)?.name ?? slug;
  const pendingMembers = (members ?? []).filter(m => !m.approved);
  return (<>
    <h1>Admin</h1>
    <h2>New accounts waiting ({pendingMembers.length})</h2>
    {!pendingMembers.length ? <p className="note">None waiting.</p> : (
      <table><thead><tr><th>Name</th><th>Signed up</th><th></th></tr></thead><tbody>
        {pendingMembers.map(m => (
          <tr key={m.id}><td>{m.display_name || "(no name)"}</td><td>{String(m.created_at).slice(0, 10)}</td>
          <td><form action={approveMember}><input type="hidden" name="id" value={m.id} />
            <button className="btn green small" type="submit">Approve</button></form></td></tr>
        ))}</tbody></table>)}
    <h2 style={{marginTop:36}}>Booking requests</h2>
    {!requests?.length ? <p className="note">No requests yet.</p> : (
      <table><thead><tr><th>Member</th><th>Gear</th><th>Dates</th><th>Note</th><th>Status</th><th></th></tr></thead><tbody>
        {requests.map((r: any) => (
          <tr key={r.id}><td>{r.profiles?.display_name || "Member"}</td><td>{name(r.gear_slug)}</td>
          <td>{r.start_date} → {r.end_date}</td><td>{r.note}</td>
          <td className={`pill ${r.status}`}>{r.status}</td>
          <td>{r.status === "pending" && (
            <form action={decide} style={{display:"flex",gap:6}}>
              <input type="hidden" name="id" value={r.id} />
              <button className="btn green small" name="status" value="approved" type="submit">Approve</button>
              <button className="btn ghost small" name="status" value="declined" type="submit">Decline</button>
            </form>)}</td></tr>
        ))}</tbody></table>)}
    <h2 style={{marginTop:36}}>All members</h2>
    <table><thead><tr><th>Name</th><th>Role</th><th>Approved</th></tr></thead><tbody>
      {(members ?? []).map(m => (
        <tr key={m.id}><td>{m.display_name || "(no name)"}</td><td>{m.role}</td><td>{m.approved ? "Yes" : "No"}</td></tr>
      ))}</tbody></table>
  </>);
}
