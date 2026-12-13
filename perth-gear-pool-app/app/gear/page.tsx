import { GEAR } from "@/lib/gear";
import Link from "next/link";
export default function Gear() {
  return (<><h1>The gear</h1><div className="grid">
    {GEAR.map(g => (
      <div className="card" key={g.slug}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={g.image} alt={g.name} />
        <div className="body"><span className="badge">{g.category}</span>
          <h3>{g.name}</h3><p>{g.description}</p>
          <p style={{marginTop:14}}><Link className="btn green small" href={`/request?gear=${g.slug}`}>Request this</Link></p>
        </div>
      </div>
    ))}
  </div></>);
}
