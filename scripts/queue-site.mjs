// Jour sans vidéo (rotation.videoDays, 02/01/2027) : inscrit l'épisode courant dans la file avec siteOnly, sans identifiant YouTube.
// Le site l'affiche à l'heure habituelle (publish-site.mjs), sans lecteur vidéo. Usage : node scripts/queue-site.mjs
import { p, readJson, writeJson } from "./lib.mjs";
const rotation = readJson(p("data/rotation.json"));
const { id, date } = readJson(p("data/state/current.json"));
const [h, m] = rotation.publishHour.split(":").map(Number);
// Heure de Paris → UTC (heure d'été comprise)
const guess = new Date(`${date}T${rotation.publishHour}:00Z`);
const local = new Intl.DateTimeFormat("en-GB", { timeZone: rotation.timezone, hour: "2-digit", minute: "2-digit", hour12: false }).format(guess).split(":").map(Number);
const publishAt = new Date(guess.getTime() - ((local[0] * 60 + local[1]) - (h * 60 + m)) * 60_000).toISOString();
const queue = readJson(p("data/state/queue.json"), { published: [] });
const old = queue.published.find((r) => r.id === id);
if (old?.longId) throw new Error(`${id} a déjà une vidéo`);
queue.published = queue.published.filter((r) => r.id !== id).concat({ id, date, publishAt, dry: false, siteOnly: true }).sort((a, b) => (a.date < b.date ? -1 : 1));
queue.lastScheduled = queue.published.at(-1).date;
writeJson(p("data/state/queue.json"), queue);
console.log(`${id} : quiz du site seul, visible le ${publishAt}`);
