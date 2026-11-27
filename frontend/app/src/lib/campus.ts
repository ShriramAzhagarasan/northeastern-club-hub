import hero from "../assets/campus/hero.jpg";
import library from "../assets/campus/library.jpg";
import isec from "../assets/campus/isec.jpg";
import quad from "../assets/campus/quad.jpg";
import arena from "../assets/campus/arena.jpg";
import boston from "../assets/campus/boston.jpg";
import bridge from "../assets/campus/extra1.jpg";
import krentzman from "../assets/campus/extra2.jpg";
import hockeyGame from "../assets/campus/sports2.jpg";
import parsonsField from "../assets/campus/sports3.jpg";
import curryCenter from "../assets/campus/social2.jpg";
import westVillage from "../assets/campus/social3.jpg";
import snellEngineering from "../assets/campus/academic2.jpg";
import credits from "../assets/campus/CREDITS.json";
import type { ClubEvent } from "../api";

export const campus = {
  hero,
  library,
  isec,
  quad,
  arena,
  boston,
  bridge,
  krentzman,
  hockeyGame,
  parsonsField,
  curryCenter,
  westVillage,
  snellEngineering,
};

export interface PhotoCredit {
  file: string;
  title: string;
  author: string;
  license: string;
  licenseUrl: string;
  sourceUrl: string;
  description: string;
}

export const photoCredits = credits as PhotoCredit[];

export interface CategoryInfo {
  value: string;
  label: string;
  image: string;
  blurb: string;
}

export const categories: CategoryInfo[] = [
  { value: "academic", label: "Academic", image: library, blurb: "Talks, workshops and study sessions" },
  { value: "cultural", label: "Cultural", image: quad, blurb: "Festivals, performances and heritage nights" },
  { value: "sports", label: "Sports", image: arena, blurb: "Tournaments, intramurals and club teams" },
];

export const categoryLabel = (value?: string) =>
  categories.find((c) => c.value === value?.toLowerCase())?.label ?? (value ? value[0].toUpperCase() + value.slice(1) : undefined);

// Events don't carry their own photos yet, so each one gets a campus photo that matches its category.
const pools: Record<string, string[]> = {
  academic: [library, isec, snellEngineering, bridge],
  cultural: [curryCenter, quad, westVillage, krentzman],
  sports: [arena, parsonsField, hockeyGame, boston], // four photos so a 3-column grid doesn't repeat row by row
  other: [boston, hero, curryCenter],
};

const poolFor = (category?: string) => pools[category?.toLowerCase() ?? ""] ?? pools.other;

const ownImage = (event: ClubEvent) =>
  event.event_image ? `data:image/jpeg;base64,${event.event_image}` : undefined;

// Stable pick for an event shown on its own, so it always gets the same photo
export const imageForEvent = (event: ClubEvent) => {
  const own = ownImage(event);
  if (own) return own;
  const pool = poolFor(event.category);
  let h = 0;
  for (const ch of event._id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return pool[h % pool.length];
};

// For a list of events: events in the same category take turns through that category's photos,
// so neighbouring cards don't repeat a picture.
export const assignEventImages = (events: ClubEvent[]) => {
  const turn: Record<string, number> = {};
  const images = new Map<string, string>();
  for (const e of events) {
    const own = ownImage(e);
    if (own) {
      images.set(e._id, own);
      continue;
    }
    const key = pools[e.category?.toLowerCase() ?? ""] ? e.category!.toLowerCase() : "other";
    const i = turn[key] ?? 0;
    turn[key] = i + 1;
    images.set(e._id, pools[key][i % pools[key].length]);
  }
  return images;
};
