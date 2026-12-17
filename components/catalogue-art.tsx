import {
  AudioLines, BookOpen, CalendarDays, Cross, Droplet, Flame, HandHeart,
  HeartHandshake, House, Landmark, Mountain, NotebookPen, Orbit, Route,
  Shirt, Sprout, Usb, Waves, Zap,
} from "lucide-react"

const palettes = [
  ["#3A0E2A", "#F2AE1C", "#F5E0EA"],
  ["#FFF7FB", "#5E1A44", "#E9BCD2"],
  ["#5E1A44", "#FFF7FB", "#F0CBDC"],
  ["#F2AE1C", "#3A0E2A", "#F6DFC0"],
  ["#E9BCD2", "#3A0E2A", "#F8E8EF"],
  ["#3A0E2A", "#FFF7FB", "#E8C5D6"],
  ["#FFF7FB", "#734262", "#ECD3E1"],
  ["#713252", "#F2AE1C", "#EDD6E2"],
]

const bookMotifs = [Route, HandHeart, Landmark, Flame, Waves, Zap, HeartHandshake, Sprout]
const shopMotifs = [Cross, Shirt, BookOpen, NotebookPen, Usb, Droplet, CalendarDays, Orbit]
const devotionalMotifs = [Mountain, Orbit, Sprout, HandHeart, House]

export function BookJacket({ index, title }: { index: number; title: string }) {
  const [ink, foil, paper] = palettes[index]
  const Motif = bookMotifs[index]

  return (
    <div className="relative isolate flex h-full items-center justify-center overflow-hidden" style={{ background: paper }}>
      <div aria-hidden="true" className="absolute inset-0 opacity-15" style={{ backgroundImage: "repeating-linear-gradient(130deg, transparent 0 16px, #5E1A44 17px, transparent 18px 35px)" }} />
      <div className="relative flex h-[9.75rem] w-28 flex-col justify-between rounded-r-md border-l-[5px] border-l-black/20 p-3 shadow-[9px_10px_18px_#3a0e2a45]" style={{ background: ink, color: foil }}>
        <Motif aria-hidden="true" strokeWidth={1.35} className="h-9 w-9" />
        <div className="border-t border-current pt-1.5 font-serif text-[11px] leading-snug">{title}</div>
      </div>
      <span aria-hidden="true" className="absolute right-2 bottom-2 rounded bg-white/90 px-2 py-1 text-[9px] font-bold tracking-wide text-primary">Illustrated cover</span>
    </div>
  )
}

export function ProductArtwork({ index }: { index: number }) {
  const [ink, foil, paper] = palettes[index]
  const Motif = shopMotifs[index]

  return (
    <div className="relative isolate grid h-full place-items-center overflow-hidden" style={{ background: paper }}>
      <div aria-hidden="true" className="absolute h-36 w-36 rounded-full border border-primary/25" />
      <div aria-hidden="true" className="relative grid h-28 w-28 place-items-center rounded-full shadow-lg" style={{ background: ink, color: foil }}>
        {index === 0 && <span className="absolute top-2 h-14 w-12 rounded-[50%] border border-current" />}
        {index === 4 && <AudioLines className="absolute bottom-2 right-3 h-5 w-5" />}
        <Motif strokeWidth={1.55} className="h-15 w-15 drop-shadow-sm" />
      </div>
      <span className="absolute right-2 bottom-2 rounded bg-white/90 px-2 py-1 text-[9px] font-bold tracking-wide text-primary">Illustration</span>
    </div>
  )
}

export function DevotionalArtwork({ index }: { index: number }) {
  const [ink, foil, paper] = palettes[index]
  const Motif = devotionalMotifs[index]

  return (
    <div aria-hidden="true" className="relative flex h-full min-h-48 items-center justify-center overflow-hidden" style={{ background: ink, color: foil }}>
      <svg viewBox="0 0 288 245" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
        <circle cx={220 - index * 38} cy={70 + index * 9} r="43" fill={paper} opacity=".28" />
        <path d="M-30 210Q50 104 130 199T320 156V275H-30Z" fill={paper} opacity=".36" transform={index % 2 ? "translate(288 0) scale(-1 1)" : undefined} />
        <path d="M-30 223Q68 173 155 222T320 195V280H-30Z" fill={foil} opacity=".45" />
        <circle cx="144" cy="123" r="51" fill="none" stroke={foil} opacity=".46" />
      </svg>
      <Motif strokeWidth={1.3} className="relative h-16 w-16 drop-shadow-sm" />
    </div>
  )
}
