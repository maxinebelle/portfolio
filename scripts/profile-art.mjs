import { writeFileSync, mkdirSync } from "node:fs";
import sharp from "sharp";
import { skills } from "../app/content.ts";

const folder = "../maxinebelle/previews/";
mkdirSync(folder + "shortcuts", { recursive: true });
const xml = (s) =>
  s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
function save(file, width, height, label, art) {
  writeFileSync(
    folder + file + ".svg",
    `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${xml(label)}">
${art}
</svg>\n`,
  );
}
async function embed(name, width) {
  const bytes = await sharp("public/" + name + ".webp")
    .resize(width)
    .webp({ quality: 85 })
    .toBuffer();
  return "data:image/webp;base64," + bytes.toString("base64");
}
const camera = await embed("instant-camera", 210);
const portrait = await embed("about", 145);
const icons = [
  [
    "about",
    "About",
    `<g transform="rotate(-6 56 47)"><rect x="24" y="10" width="64" height="76" rx="2" fill="#fffef9" stroke="#d7cebd"/>
 <image xlink:href="${portrait}" x="29" y="15" width="54" height="54"/><path d="M42 78h26" stroke="#bfaa8b"/></g>
 <path d="M39 8l33 -3 1 12 -33 3Z" fill="#d7bc87" opacity=".77"/>`,
  ],
  [
    "projects",
    "Projects",
    `<path stroke="#784528" stroke-width="6" d="M15 81H97"/>
 ${["#274d41", "#344962", "#9c513c", "#5f4b63"]
   .map(
     (
       color,
       i,
     ) => `<g transform="translate(${23 + 16 * i} ${[19, 11, 22, 16][i]}) rotate(${i === 3 ? -9 : 0} 8 60)">
 <rect width="16" height="${[59, 67, 56, 62][i]}" rx="3" fill="${color}"/><path d="M3 3V${[56, 64, 53, 59][i]}" stroke="#fff" opacity=".17"/>
 <path d="M1 6h14M1 9h14M1 48h14M1 51h14" stroke="#d5b381"/><path d="M8 22l3 6 -3 6 -3 -6Z" fill="#e0bd8a"/></g>`,
   )
   .join("")}`,
  ],
  [
    "journal",
    "Journal",
    `<g transform="rotate(8 55 46)"><rect x="38" y="9" width="42" height="52" fill="white"/><rect x="41" y="12" width="36" height="38" fill="#798d93"/><path d="M41 37l10 -7 9 8 17 -13v25H41Z" fill="#526456"/></g><image xlink:href="${camera}" x="14" y="28" width="84" height="56"/>`,
  ],
  [
    "design",
    "Design",
    `<g transform="rotate(8 56 45)"><rect x="20" y="15" width="72" height="64" rx="5" fill="#fffefb" stroke="#c8b7a1"/>
 <path d="M26 21h29v35H26Z" fill="#b3805a"/><path d="M59 21h27v16H59Z" fill="#40594c"/><path d="M59 41h27v15H59Z" fill="#84677d"/>
 <path d="M26 63h33M26 68h20" stroke="#6c5c4f" stroke-width="2"/></g>
 <g transform="rotate(40 72 49)"><rect x="69" y="11" width="8" height="72" rx="2" fill="#5a3528"/><path d="M69 83h8l-4 10Z" fill="#bb855e"/>
 <path d="M70 16h6M70 19h6" stroke="#eed3a6"/></g>`,
  ],
  [
    "skills",
    "Skills",
    `<rect x="15" y="17" width="82" height="57" rx="5" fill="#15191a"/><rect x="19" y="21" width="74" height="48" rx="2" fill="#33463f"/>
 <path d="M45 34l-11 11 11 10M67 34l11 11 -11 10M60 30l-8 29" stroke="#f2d7aa" stroke-width="3" fill="none"/>
 <path d="M15 73h82l6 5 -3 3H12l-3 -3Z" fill="#aaa79f"/><path d="M43 74h26" stroke="#615b53" stroke-width="2"/>`,
  ],
  [
    "honors",
    "Honors",
    `<path fill="#254f43" d="M39 47h19l-9 40 -9 -11 -13 3Zm16 0h19l12 32 -14 -3 -9 11Z"/>
 <circle cx="56" cy="38" r="29" fill="url(#gold)" stroke="#815638" stroke-width="2"/><circle cx="56" cy="38" r="23" fill="none" stroke="#84572d"/>
 <path d="M56 18Q57 37 76 38Q57 39 56 58Q55 39 36 38Q55 37 56 18" fill="#734825"/>`,
  ],
  [
    "resume",
    "Résumé",
    `<path d="M27 10h42l16 16v58H27Z" fill="#fffef9" stroke="#b7ab9e"/><path d="M69 10v16h16" fill="#d0c6bb"/>
 <path d="M35 24h22M35 31h28M35 42h42M35 48h36" stroke="#8c8076" stroke-width="2"/>
 <rect x="21" y="56" width="57" height="21" rx="2" fill="#944432"/><text x="50" y="71" font-family="Arial" font-weight="bold" font-size="14" fill="white" text-anchor="middle">PDF</text>`,
  ],
  [
    "contact",
    "Contact",
    `<path fill="#ac835b" d="M16 34L56 8l40 26v45H16Z"/><rect x="26" y="19" width="60" height="49" fill="#fffdf7"/><path d="M36 28h40M36 35h34" stroke="#cca984"/>
 <path d="M16 34l40 21 40 -21v45H16Z" fill="#d7b58d"/><path d="M16 79L56 49 96 79Z" fill="#eccfa9" stroke="#b08d60"/>
 <circle cx="56" cy="55" r="11" fill="#883f37"/><circle cx="56" cy="55" r="8" fill="none" stroke="#c57c63"/><path d="M56 49l1 5 5 1 -5 1 -1 5 -1 -5 -5 -1 5 -1Z" fill="#ebce9c"/>`,
  ],
];
for (const [i, [name, label, graphic]] of icons.entries()) {
  save(
    "shortcuts/" + name,
    112,
    120,
    label,
    `<defs>
 <linearGradient id="paper" x2=".45" y2="1"><stop stop-color="#fbfaf7"/><stop offset="1" stop-color="#eae2d6"/></linearGradient>
 <linearGradient id="gold" x2="1" y2=".4"><stop stop-color="#a57137"/><stop offset=".55" stop-color="#f4d492"/><stop offset="1" stop-color="#b17f42"/></linearGradient>
 <filter id="shade" x="-25%" y="-25%" width="150%" height="170%"><feDropShadow dy="3" dx="0" stdDeviation="2.3" flood-color="#382417" flood-opacity=".24"/></filter>
 </defs>
 <style>@media(prefers-reduced-motion:no-preference){.art{animation:lift 10s ${i * 0.21}s ease-in-out infinite}@keyframes lift{0%,8%,100%{transform:translateY(0)}4%{transform:translateY(-4px)}}}</style>
 <rect x="2" y="2" width="108" height="116" rx="16" fill="url(#paper)"/>
 <g filter="url(#shade)" class="art">${graphic}</g>
 <text x="56" y="105" text-anchor="middle" font-family="Arial,sans-serif" font-size="16" font-weight="600" fill="#31281e">${label}</text>`,
  );
}

save(
  "hello",
  760,
  280,
  "Hi, I’m Marie Belle. I’m a fourth-year IT student in Cebu looking for an internship in software development or testing.",
  `
<style>
text {font:24px system-ui,sans-serif;fill:#262724}
@media(prefers-reduced-motion:no-preference){
.bubble{animation:enter .6s ease-out backwards}
@keyframes enter{from{opacity:0;transform:translateY(12px)}}
.dots{animation:typing 1.1s both}
@keyframes typing{0%,30%,70%,100%{opacity:0}12%,50%,86%{opacity:1}}
}
</style>
<g class="bubble"><path fill="#264d40" d="M482 8h240q27 0 27 27v6q0 12 10 22l-26 -3q-6 3 -18 3H482a27.5 27.5 0 0 1 0 -55"/><text x="480" y="44" style="fill:white">Hi! Who built this?</text></g>
<g opacity="0" class="dots" fill="#a58c70"><circle cx="40" cy="111" r="6"/><circle cx="63" cy="111" r="6"/><circle cx="86" cy="111" r="6"/></g>
<g class="bubble" style="animation-delay:1.1s">
<rect x="10" y="80" rx="27" width="699" height="80" fill="#eeeae4"/>
<text x="36" y="113">I’m Marie Belle, a fourth-year IT student in</text>
<text x="36" y="143">Lapu-Lapu City, Cebu.</text>
</g>
<g class="bubble" style="animation-delay:1.8s">
<path d="M37 171h666q27 0 27 27v36q0 27 -27 27H37l-14 -2 -22 4q9 -10 9 -24v-41q0 -27 27 -27" fill="#eeeae4"/>
<text x="36" y="207">I’m looking for an internship where I can help</text>
<text x="36" y="239">build software and test how it works.</text>
</g>`,
);

const rows = [
  ["web", "Programming & web"],
  ["databases", "Databases"],
  ["design", "Design & prototyping"],
  ["development", "Development & version control"],
  ["networking", "Networking & simulation"],
];
save(
  "tools",
  1040,
  334,
  "Tools I use for programming, databases, design, development and networking",
  `
<style>
text{font:21px Consolas,monospace;fill:#38362f}
.comment{fill:#646b60}.name{fill:#794432}.list{fill:#25584c}
@media(prefers-reduced-motion:no-preference){
.cursor{animation:blink 1.2s steps(2) infinite}
@keyframes blink{50%{opacity:0}}
.active{animation:step 10s steps(5,end) infinite}
@keyframes step{to{transform:translateY(170px)}}
}
</style>
<rect width="1040" height="334" rx="15" fill="#f5f2ec"/>
<path d="M15 0H1025Q1040 0 1040 15V56H0V15Q0 0 15 0" fill="#283e36"/>
<g fill="#d4ac7c"><circle cx="32" cy="28" r="7"/><circle opacity=".75" cx="56" cy="28" r="7"/><circle opacity=".45" cx="80" cy="28" r="7"/></g>
<text x="520" y="35" text-anchor="middle" style="fill:#fff9ef;font:20px system-ui">portfolio　/　tools.js</text>
<rect class="active" x="67" y="108" width="973" height="34" fill="#e4ded1"/>
<path d="M66 56v278" stroke="#dbd4c5"/>
${Array.from({ length: 7 }, (_, i) => '<text class="comment" x="26" y="' + (97 + 34 * i) + '">' + (i + 1) + "</text>").join("")}
<text x="91" y="97">const toolkit = {</text>
${rows
  .map(
    ([key, label], i) =>
      `<text x="118" y="${131 + i * 34}" class="name">${key}: <tspan class="list">[${skills[
        label
      ]
        .split(", ")
        .map((x) => '"' + xml(x) + '"')
        .join(", ")}]</tspan>,</text>`,
  )
  .join("\n")}
<text x="91" y="301">}</text>
<rect class="cursor" x="109" y="283" width="2" height="24" fill="#2a5548"/>`,
);
