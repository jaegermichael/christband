import {
  Building2, Compass, CookingPot, Flame, HandHeart, HeartHandshake, Laptop,
  Megaphone, MicVocal, Mountain, Plane, Printer, Scale, Scissors, Users,
  Utensils, Wrench,
} from "lucide-react"

const motifs = {
  event: [HandHeart, Flame, Mountain, MicVocal, Users, HeartHandshake],
  business: [Printer, CookingPot, Wrench, Scissors, Scale, Plane, Laptop, Building2],
  advert: [Megaphone, Utensils, Compass],
}

const palettes = [
  ["#3A0E2A", "#F2AE1C"], ["#5E1A44", "#FFF7FB"],
  ["#43203B", "#EEC1D8"], ["#6C2651", "#F6C86A"],
  ["#4B1932", "#F8CEDF"], ["#613551", "#FFE9F4"],
  ["#48233F", "#FFE1A8"], ["#63203C", "#FFF7FB"],
]

export function ListingArtwork({ kind, index }: { kind: keyof typeof motifs; index: number }) {
  const Icon = motifs[kind][index]
  const [ink, foil] = palettes[(index + (kind === "advert" ? 4 : 0)) % palettes.length]
  const align = kind === "business" ? "left-[78%] top-[44%]" : "left-1/2 top-[44%]"

  return (
    <div aria-hidden="true" className="absolute inset-0 overflow-hidden" style={{ background: ink, color: foil }}>
      <svg viewBox="0 0 400 180" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full" fill="none">
        <path d="M-80 160Q20 18 175 61T480 21M-80 178Q70 40 175 79T480 39M-80 196Q72 58 175 97T480 57" stroke="currentColor" opacity=".27" transform={index % 2 ? "translate(400 0) scale(-1 1)" : undefined} />
        <circle cx={(72 + index * 41) % 350} cy={34 + (index % 3) * 17} r={60 + index * 5} fill="currentColor" opacity=".095" />
        <path d="M48 23h16m-8-8v16M349 143h12m-6-6v12" stroke="currentColor" opacity=".7" />
      </svg>
      <div className={`absolute ${align} grid size-20 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-current/65`} style={{ background: ink }}>
        <Icon className="size-10" strokeWidth={1.35} />
      </div>
    </div>
  )
}
