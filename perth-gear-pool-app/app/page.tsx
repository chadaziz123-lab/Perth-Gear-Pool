import Link from "next/link";
export default function Home() {
  return (<>
    <section className="hero">
      <h1>Is hiking gear too expensive?</h1>
      <p>Yes? Then let&apos;s split it.</p>
      <div className="example">$500 tent ÷ 5 people = $100 each</div>
      <p style={{marginTop:26}}><Link className="btn" href="/request">Request a booking</Link></p>
    </section>
    <div className="grid">
      <div className="card"><div className="body"><h3>Only buy into gear you want</h3><p className="note">Each item is split between the people who will actually use it.</p></div></div>
      <div className="card"><div className="body"><h3>Book it whenever</h3><p className="note">Pick your dates on the calendar. First in, first served.</p></div></div>
      <div className="card"><div className="body"><h3>Admin approves every request</h3><p className="note">Send a request in the app and admin will confirm it.</p></div></div>
    </div>
  </>);
}
