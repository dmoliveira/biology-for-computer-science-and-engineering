import {
  createElement,
  BookOpen,
  FlaskConical,
  ChartNoAxesColumn,
  Users,
  Search,
  Bookmark,
  ArrowRight,
  LayoutGrid,
  List,
  ArrowUpRight,
  X,
  Check,
  Layers,
  CirclePlay,
  Volume2,
  Square,
  Download,
  Upload,
  Heart,
  ChevronRight,
  ChevronLeft,
  PencilLine,
  Map,
  CircleCheck,
  Plus,
  Maximize2,
  Film,
  BookMarked,
  Compass,
  Microscope,
} from "lucide";
const icons = {
  BookOpen,
  FlaskConical,
  ChartNoAxesColumn,
  Users,
  Search,
  Bookmark,
  ArrowRight,
  LayoutGrid,
  List,
  ArrowUpRight,
  X,
  Check,
  Layers,
  CirclePlay,
  Volume2,
  Square,
  Download,
  Upload,
  Heart,
  ChevronRight,
  ChevronLeft,
  PencilLine,
  Map,
  CircleCheck,
  Plus,
  Maximize2,
  Film,
  BookMarked,
  Compass,
  Microscope,
};
export const icon = (name, size = 19) =>
  createElement(icons[name], {
    width: size,
    height: size,
    "stroke-width": 1.8,
    "aria-hidden": "true",
  }).outerHTML;
export const repo =
  "https://github.com/dmoliveira/biology-for-computer-science-and-engineering";
export const donate = "https://buy.stripe.com/8x200i8bSgVe3Vl3g8bfO00";
export const discussion = repo + "/discussions";
export const esc = (s) =>
  s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
export const num = (n) => String(n).padStart(2, "0");
export const art = (m) =>
  `<img src="./art/${m.number ?? m.art}.webp" alt="" loading="lazy">`;
export const figureParts = [
  [
    "Nucleus",
    "A membrane-bound compartment holding most of this cell’s DNA. The darker structure inside is the nucleolus, where ribosome assembly begins.",
    31,
    38,
    15,
    10,
  ],
  [
    "Mitochondrion",
    "The folds of its inner membrane increase the surface available for energy conversion. A cell can have many mitochondria.",
    57,
    16,
    80,
    5,
  ],
  [
    "Golgi apparatus",
    "These curved stacks modify and sort cargo. Nearby vesicles carry material between compartments.",
    79,
    43,
    91,
    73,
  ],
  [
    "Cell membrane",
    "A flexible lipid bilayer with embedded proteins. Its selective permeability helps the cell maintain a different internal environment.",
    27,
    87,
    12,
    79,
  ],
  [
    "Rough ER",
    "Ribosomes on this membrane network make many proteins destined for membranes or export.",
    39,
    66,
    53,
    95,
  ],
];
export function figure() {
  return `<figure class="cell"><div class="specimen"><div class="orbit"></div><img src="./art/cell.webp" alt="Illustrated animal cell cutaway showing a purple nucleus, blue membrane folds and orange mitochondria"><svg class="pointers" aria-hidden="true" viewBox="0 0 600 400">${figureParts
    .map(([, , x, y, a, b], i) => {
      const px = (0.14 + (0.72 * x) / 100) * 600,
        py = (0.135 + (0.72 * y) / 100) * 400,
        ex = a * 6,
        ey = b * 4 + (b < 40 ? 14 : -14);
      return `<path d="M${px} ${py} L${ex} ${(py + ey) / 2} V${ey}" stroke="#305c52" fill="none" stroke-width="1.25"/><circle cx="${px}" cy="${py}" r="5.5" fill="#174f44" stroke="white" stroke-width="2.6"/>`;
    })
    .join("")}</svg>
 ${figureParts.map(([s, , , , a, b], i) => `<button data-part="${i}" style="left:${a}%;top:${b}%">${s} ${icon("Plus", 13)}</button>`).join("")}</div>
 <figcaption><span>FIG. 01</span> Animal cell <button data-enlarge aria-label="Explore animal cell">${icon("Maximize2", 15)}</button></figcaption></figure>`;
}
export function filmPlayer(f) {
  return `<div class="player"><video controls playsinline preload="none" poster="./films/${f.name}.jpg" aria-label="${f.title}" src="./films/${f.name}.mp4"><track kind="captions" default srclang="en" label="English" src="./films/${f.name}.vtt"></video><details><summary>Transcript &amp; audio</summary><p>${f.summary}</p><p>${f.cues.map((c) => c[2]).join(" ")}</p><audio controls preload="none" src="./films/${f.name}.mp3"></audio></details></div>`;
}
