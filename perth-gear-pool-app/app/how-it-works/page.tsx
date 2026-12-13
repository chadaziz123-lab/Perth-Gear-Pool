const STEPS = [
  ["Buy a share of the gear", "Only pay for gear you actually want. Each item is split between its owners."],
  ["Only owners can book it", "If you chipped in for an item, you can book it."],
  ["Pick your dates", "Send a booking request in the app. Admin approves every request."],
  ["First in, first served", "Booked already? Pick another weekend."],
  ["Max 7 days per booking", "Longer needs approval from every other owner of that item."],
  ["Return it clean and dry", "Send a photo in the group chat when it's back."],
];
export default function HowItWorks() {
  return (<><h1>How it works</h1><div className="steps">
    {STEPS.map(([t, d], i) => (
      <div className="step" key={t}><div className="n">{i + 1}</div>
      <div><h3 style={{margin:"4px 0"}}>{t}</h3><p className="note" style={{margin:0}}>{d}</p></div></div>
    ))}
  </div></>);
}
