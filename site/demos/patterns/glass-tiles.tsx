import { Check } from "lucide-react";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/** Stand-ins for your photos and videos: colour, hard edges and a caption, so glass has something to blur. */
export const MEDIA = [
  {
    id: 1,
    title: "Proofing",
    length: "0:42",
    look: "bg-linear-to-br from-amber-200 via-orange-400 to-rose-600",
    shape: "-top-8 -right-8 size-32 rounded-full bg-yellow-100/70",
  },
  {
    id: 2,
    title: "Rhubarb buns",
    length: "0:18",
    look: "bg-linear-to-tr from-fuchsia-600 via-pink-500 to-rose-300",
    shape: "bottom-10 -left-6 h-10 w-40 -rotate-12 bg-white/60",
  },
  {
    id: 3,
    title: "6 am",
    length: "1:05",
    look: "bg-linear-to-b from-sky-300 via-indigo-500 to-violet-800",
    shape: "top-1/3 left-1/4 size-20 rotate-45 rounded-xl bg-white/50",
  },
  {
    id: 4,
    title: "Flour",
    length: "0:09",
    look: "bg-linear-to-br from-emerald-200 via-teal-500 to-cyan-800",
    shape: "-bottom-10 right-4 size-36 rounded-full border-[10px] border-white/60",
  },
  {
    id: 5,
    title: "Counter",
    length: "0:33",
    look: "bg-linear-to-tl from-yellow-300 via-lime-400 to-green-700",
    shape: "top-6 left-6 h-3 w-24 rounded-full bg-black/40",
  },
  {
    id: 6,
    title: "Night shift",
    length: "2:10",
    look: "bg-linear-to-br from-indigo-950 via-blue-800 to-cyan-400",
    shape: "top-8 right-8 size-12 rounded-full bg-amber-200",
  },
  { id: 7, title: "Crumb shot", length: "0:21", look: "bg-linear-to-r from-orange-300 via-amber-500 to-yellow-700", shape: "inset-x-6 top-1/2 h-px bg-white" },
  {
    id: 8,
    title: "Market",
    length: "0:57",
    look: "bg-linear-to-br from-red-500 via-orange-500 to-amber-300",
    shape: "bottom-6 left-6 size-16 rounded-lg bg-white/70",
  },
  {
    id: 9,
    title: "Starter",
    length: "0:14",
    look: "bg-linear-to-b from-stone-100 via-stone-300 to-stone-600",
    shape: "top-1/4 right-1/4 size-24 rounded-full bg-amber-400",
  },
  {
    id: 10,
    title: "Delivery",
    length: "0:48",
    look: "bg-linear-to-tr from-blue-600 via-sky-400 to-emerald-200",
    shape: "-top-6 left-1/3 h-40 w-8 rotate-12 bg-white/50",
  },
  {
    id: 11,
    title: "Glaze",
    length: "0:26",
    look: "bg-linear-to-br from-pink-200 via-purple-400 to-indigo-700",
    shape: "bottom-1/4 right-6 size-14 rotate-12 rounded-md bg-pink-100",
  },
  { id: 12, title: "Close", length: "1:12", look: "bg-linear-to-b from-slate-800 via-slate-600 to-orange-400", shape: "bottom-0 inset-x-0 h-1/3 bg-black/40" },
] as const;

export type Media = (typeof MEDIA)[number];

interface TileProps extends ComponentProps<"button"> {
  media: Media;
  selected?: boolean;
}

/** One photo or video. A real button: in select mode it toggles, with `aria-pressed`. */
export function Tile({ media, selected = false, className, ...props }: TileProps) {
  return (
    <button
      type="button"
      className={cn(
        "relative aspect-[4/5] overflow-hidden rounded-2xl outline-none transition-[scale] duration-(--aura-duration-snap) ease-aura-snap focus-visible:ring-[3px] focus-visible:ring-ring",
        media.look,
        selected && "scale-[0.94]",
        className,
      )}
      {...props}
    >
      <i aria-hidden className={cn("absolute", media.shape)} />
      <span className="aura-media absolute inset-x-0 bottom-0 flex items-end justify-between bg-linear-to-t from-black/50 to-transparent px-3 pt-6 pb-2.5 text-left">
        <span className="text-[13px] font-medium">{media.title}</span>
        <span className="font-mono text-[11px]">{media.length}</span>
      </span>
      {selected && (
        <span className="aura-media absolute top-2 right-2 grid size-6 place-items-center rounded-full bg-primary text-primary-foreground">
          <Check className="size-4" />
        </span>
      )}
    </button>
  );
}
