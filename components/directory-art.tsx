import { BookOpen, Church, HandHeart, HeartHandshake, Leaf, Network, Sprout, Users } from "lucide-react"

const palettes = [
  ["#3A0E2A", "#F2AE1C"], ["#561D45", "#F8CE85"],
  ["#502635", "#F4C7B0"], ["#361F42", "#E9BCCF"],
  ["#493727", "#F4CE94"], ["#63314B", "#FFD9E9"],
  ["#4A1635", "#F2BA61"], ["#363047", "#E9D1A7"],
]
const ministryIcons = [Network, Users, Church, Sprout, BookOpen, HeartHandshake, Leaf, HandHeart]

export function DirectoryArt({ kind, name, index }: {
  kind: "church" | "pastor" | "ministry"
  name: string
  index: number
}) {
  const [background, accent] = palettes[index % palettes.length]
  const initials = name.split(/\s+/).slice(-2).map((part) => part[0]).join("").toUpperCase()
  const Icon = kind === "church" ? Church : ministryIcons[index % ministryIcons.length]
  return (
    <div
      aria-hidden="true"
      className="relative flex h-full items-center justify-center overflow-hidden"
      style={{ backgroundColor: background, color: accent }}
    >
      <div className="absolute inset-0 opacity-20" style={{
        backgroundImage: `repeating-linear-gradient(${35 + index * 17}deg, transparent 0 18px, currentColor 19px 20px, transparent 21px 36px)`,
        maskImage: "linear-gradient(90deg, black, transparent 80%)",
      }} />
      <div className="absolute -right-10 -top-20 size-64 rounded-full border border-current opacity-30" />
      <div className="relative mb-6 grid h-20 w-16 place-items-center rounded-t-full border border-current">
        {kind === "pastor" ? <span className="font-serif text-2xl tracking-wide">{initials}</span> : <Icon className="size-8" strokeWidth={1.25} />}
      </div>
    </div>
  )
}
