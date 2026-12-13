// The fridge light has had all night to form an opinion. This program
// scores ten original 3 a.m. confessions against the published brief:
// a concrete leftover, a mumbled excuse, somebody to blame at breakfast,
// and a final clause that turns the whole thing. Deterministic, stdlib only.
import { mkdirSync, writeFileSync } from "node:fs";

const candidates: string[] = [
  "3 a.m., cold lasagna, no plate: 'I'm just evening it out,' you whisper, planning to blame the cat—who, unlike you, has an alibi: asleep on my warm motor.",
  "It's 3 a.m. and you're eating half a birthday cake with a spoon, saying it looked lonely; tomorrow you'll blame your brother, who is allergic to chocolate.",
  "3 a.m.: the last slice of pepperoni pizza, eaten cold over the sink—'saving it from going bad'—and by breakfast you'll swear Grandma must have wanted it.",
  "You found the leftover roast chicken at 3 a.m. and called it 'checking it's still good'; blame the dog tomorrow, though he's been locked out of the kitchen all night.",
  "3 a.m. and it's your roommate's labeled tiramisu: 'the label was coming off anyway.' You'll blame her boyfriend, who hasn't visited since Tuesday.",
  "Cold spaghetti at 3 a.m., straight from the tub, because 'noodles shrink overnight.' At breakfast you'll blame Dad—he taught you that excuse in 2009.",
  "3 a.m.: three leftover dumplings, gone in the dark, 'so they don't tempt anyone.' Tomorrow the cat takes the blame; she has already retained counsel.",
  "You're eating Mum's leftover curry at 3 a.m. and calling it 'quality control.' Blame your sister at breakfast—she only ever steals the good leftovers.",
  "3 a.m., the final meatball, speared on a fork: 'it was rolling toward the edge.' You'll blame the dog, who cannot reach the shelf and knows it.",
  "Half a cheesecake at 3 a.m. and the excuse is 'it was already cut crooked.' Blame Uncle Ray tomorrow; he has blamed you for less, and with witnesses.",
];

const leftovers = [
  "cold lasagna", "birthday cake", "pepperoni pizza", "roast chicken",
  "tiramisu", "cold spaghetti", "dumplings", "leftover curry",
  "meatball", "cheesecake",
];
const blameTargets = [
  "cat", "brother", "grandma", "dog", "boyfriend",
  "dad", "sister", "uncle ray",
];
const turnMarkers = ["—who", "—he", "though", "already", "unlike", "knows it", "witnesses"];

function score(line: string): number {
  const lower = line.toLowerCase();
  let points = 0;
  if (line.length > 160) return -Infinity;
  if (lower.includes("3 a.m.")) points += 3;               // the light's shift
  if (leftovers.some((food) => lower.includes(food))) points += 4; // concrete leftover
  if (line.includes("'")) points += 4;                      // excuse, mumbled aloud
  if (lower.includes("blame")) points += 3;                 // breakfast fall guy
  if (blameTargets.some((who) => lower.includes(who))) points += 3;
  // A turn that also gives the blamed party an alibi reframes blame AND excuse.
  points += Math.min(turnMarkers.filter((mark) => lower.includes(mark)).length, 2) * 1.5;
  if (lower.includes("alibi")) points += 2;
  if (lower.includes("whisper") || lower.includes("dark")) points += 1; // door-open scene
  if (lower.includes("no plate") || lower.includes("straight from")) points += 1; // caught in the act
  points -= Math.abs(150 - line.length) / 50;               // use the room, don't pad
  return points;
}

const ranked = candidates
  .map((line) => ({ line, points: score(line) }))
  .sort((a, b) => b.points - a.points);

const winner = ranked[0].line;
if (winner.length < 1 || winner.length > 160) {
  throw new Error(`winner is ${winner.length} characters, outside 1-160`);
}

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", winner, "utf8");
console.log(`${winner.length} chars, score ${ranked[0].points.toFixed(2)}: ${winner}`);
