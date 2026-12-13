export type GearItem = { slug: string; name: string; category: string; image: string; description: string };
// Prefilled descriptions — edit these any time, then redeploy.
export const GEAR: GearItem[] = [
  { slug: "lanshan-1", name: "3F UL Gear Lanshan 1", category: "Tent", image: "/gear/lanshan-1.jpg", description: "Ultralight 3-season 1-person trekking-pole tent. Super light for solo overnighters and fastpacking." },
  { slug: "denali-ascent-2", name: "Denali Ascent 2", category: "Tent", image: "/gear/denali-ascent-2.jpg", description: "2-person tent with more room to spread out. Great for couples or a comfier basecamp." },
  { slug: "spark-i", name: "Sea to Summit Spark I", category: "Sleeping bag", image: "/gear/spark-i.jpg", description: "Ultralight down sleeping bag for warm nights. Packs down tiny." },
  { slug: "spark-ii", name: "Sea to Summit Spark II", category: "Sleeping bag", image: "/gear/spark-ii.jpg", description: "Ultralight down sleeping bag, a step warmer than the Spark I for cooler nights." },
  { slug: "pro-25-short", name: "Mountain Designs Pro 2.5 Short", category: "Sleeping mat", image: "/gear/pro-25-short.jpg", description: "Three-quarter length sleeping mat. Light and compact, pair it with your pack under your feet." },
  { slug: "ether-light-xr", name: "Sea to Summit Ether Light XR Small", category: "Sleeping mat", image: "/gear/ether-light-xr.jpg", description: "Thick, comfy air mat in a small size. Sleeps like a dream after a big day." },
  { slug: "jetboil-group", name: "Jetboil Group Cooking Set", category: "Cook kit", image: "/gear/jetboil-group.jpg", description: "Group cooking set for boiling water and cooking for the crew, fast." },
];
