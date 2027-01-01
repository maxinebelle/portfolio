import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { openSync } from "fontkit";
import { person } from "../app/content.ts";

// Self-contained artwork for GitHub's image renderer. All lettering, paper
// details and ornaments stay sharp as the profile scales down on a phone.
const folder = "../maxinebelle/previews/";
mkdirSync(folder, { recursive: true });
const xml = (text) =>
  text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const base64 = (path) => readFileSync(path).toString("base64");
const fonts = {
  roman: [
    "@fontsource/cormorant-garamond",
    "cormorant-garamond-latin-500-normal",
  ],
  italic: [
    "@fontsource/cormorant-garamond",
    "cormorant-garamond-latin-500-italic",
  ],
  signature: ["@fontsource/allura", "allura-latin-400-normal"],
  sans: ["@fontsource-variable/manrope", "manrope-latin-wght-normal"],
};
const faces = Object.fromEntries(
  Object.entries(fonts).map(([key, [pkg, file]]) => [
    key,
    openSync("node_modules/" + pkg + "/files/" + file + ".woff2"),
  ]),
);

// Use the exact curves from the website fonts. External font requests and
// delayed loading inside an SVG would otherwise change the cover layout.
function type(
  text,
  family,
  size,
  x,
  y,
  fill,
  { tracking = 0, width, center = false } = {},
) {
  const font = faces[family];
  const run = font.layout(text);
  const sy = size / font.unitsPerEm;
  const advance = run.advanceWidth * sy + (run.glyphs.length - 1) * tracking;
  const sx = sy * (width ? width / advance : 1);
  let offset = 0;
  const paths = run.glyphs
    .map((glyph, i) => {
      if (glyph.id === 0) throw Error("Missing glyph in " + text);
      const { xAdvance, xOffset, yOffset } = run.positions[i];
      const tx = offset + xOffset;
      offset += xAdvance + tracking / sy;
      return glyph.path.commands.length
        ? `<path transform="translate(${tx.toFixed(2)} ${yOffset})" d="${glyph.path.toSVG()}"/>`
        : "";
    })
    .join("");
  const left = center ? x - (width || advance) / 2 : x;
  return {
    width: width || advance,
    svg: `<g fill="${fill}" ${family === "sans" ? `stroke="${fill}" stroke-width="${0.94 / sy}" stroke-linejoin="round"` : ""} transform="translate(${left} ${y}) scale(${sx} -${sy})">${paths}</g>`,
  };
}
function save(name, title, height, styles, art) {
  writeFileSync(
    folder + name + ".svg",
    `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1200" height="${height}" viewBox="0 0 1200 ${height}" role="img" aria-labelledby="title">
<title id="title">${xml(title)}</title>
<defs>
 <path id="spark" d="M0-29C2-7 4-3 20 0C4 3 2 7 0 29C-2 7-4 3-20 0C-4-3-2-7 0-29"/>
 <linearGradient id="foil" x1="0" x2="1" y1=".7" y2=".2"><stop stop-color="#97703e"/><stop offset=".28" stop-color="#dec288"/><stop offset=".58" stop-color="#ae8349"/><stop offset="1" stop-color="#f1d49e"/></linearGradient>
 <linearGradient id="cloth" x1="0" x2=".65" y2="1"><stop stop-color="#335449"/><stop offset="1" stop-color="#142f2a"/></linearGradient>
 <linearGradient id="paper" x1="0" x2=".9" y1=".4" y2="1"><stop stop-color="#f2ede4"/><stop offset=".48" stop-color="#fcf8ee"/><stop offset="1" stop-color="#e8e0d1"/></linearGradient>
 <pattern id="weave" width="4" height="4" patternUnits="userSpaceOnUse"><path stroke="#fff" stroke-opacity=".07" d="M1 0v4M0 1h4"/><path stroke="#101611" stroke-opacity=".05" d="M3 0v4"/></pattern>
</defs>
<style>
${styles.trim()}
@media(prefers-reduced-motion:no-preference) {
 .spark {animation:glow 4s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
 .late {animation-delay:-2s}
 @keyframes glow {0%,100%{opacity:.98}50%{transform:scale(.62) rotate(22deg);opacity:.42}}
}
</style>
${art}
</svg>\n`,
  );
}
const star = (x, y, scale, color = "#c19656", late = false) =>
  `<g transform="translate(${x},${y}) scale(${scale})"><use class="spark${late ? " late" : ""}" xlink:href="#spark" fill="${color}"/></g>`;
const mask = readFileSync("public/silhouette.svg", "utf8").match(
  /<path [^>]+\/>/,
)[0];
save(
  "folio",
  person.name + " · IT student in Cebu, Philippines · Open my portfolio",
  558,
  `
@media(prefers-reduced-motion:no-preference){
 .orbit{animation:orbit 19s linear infinite;transform-origin:918px 288px}
 @keyframes orbit {to{transform:rotate(360deg)}}
 .swash{stroke-dasharray:520;animation:swash 9s ease-in-out infinite}
 @keyframes swash{0%,100%{stroke-dashoffset:0}74%{stroke-dashoffset:0}86%{stroke-dashoffset:-520}86.01%{stroke-dashoffset:520}}
 .arrow{animation:nudge 4s ease-in-out infinite}
 @keyframes nudge{15%,45%{transform:translate(0)}30%{transform:translate(5px,-5px)}}
}`,
  `
<defs>
 <clipPath id="cutout">${mask}</clipPath>
 <clipPath id="frame"><path d="M712 514V283a206 206 0 0 1 412 0V514Z"/></clipPath>
 <linearGradient id="fold"><stop stop-color="#33240e" stop-opacity=".24"/><stop offset=".32" stop-color="#33240e" stop-opacity=".06"/><stop offset="1" stop-color="#33240e" stop-opacity="0"/></linearGradient>
</defs>
<rect width="1200" height="558" fill="url(#paper)"/>
<path fill="url(#cloth)" d="M0 0H61V558H0Z"/>
<path stroke="url(#foil)" fill="none" d="M15 0V558 M47 0V558 M53 0V558 M0 38H61 M0 45H61 M0 513H61 M0 520H61"/>
<rect width="1200" height="558" fill="url(#weave)" opacity=".65"/>
<rect x="61" width="54" height="558" fill="url(#fold)"/>
<rect x="90" y="24" width="1084" height="510" fill="none" stroke="#b49b72"/>
<path stroke="#bb9a64" d="M31 82V227 M31 331V476"/>
${star(31, 279, 0.65, "#e2c089")}
<path d="M712 514V283a206 206 0 0 1 412 0V514Z" fill="url(#cloth)"/>
<g clip-path="url(#frame)">
 <rect x="700" y="60" width="440" height="460" fill="url(#weave)"/>
 <circle cx="918" cy="288" r="171" fill="none" stroke="#c2a977" stroke-opacity=".68"/>
 <g class="orbit">
 <circle cx="918" cy="288" r="193" stroke="#dbc28a" stroke-width="1.8" stroke-dasharray="1 7" fill="none"/>
 <circle cx="918" cy="95" r="6" fill="#f3d19b"/><circle cx="918" cy="481" r="4" fill="#edd09d"/>
 </g>
 <g transform="translate(692 -53) scale(1.04)" clip-path="url(#cutout)">
  <image xlink:href="data:image/webp;base64,${base64("public/portrait.webp")}" width="400" height="548" preserveAspectRatio="none"/>
 </g>
</g>
<path d="M700 514V283a218 218 0 0 1 436 0V514M691 514H1145" stroke="#a78b56" stroke-width="2" fill="none"/>
${star(755, 216, 0.72, "#f2d393")}
${star(1090, 279, 1.12, "#fbe8c3", true)}
${star(1072, 244, 0.35, "#e6c188")}
${star(688, 101, 0.93)}
${star(663, 131, 0.37, "#947147", true)}
${type("IT STUDENT   /   CEBU, PH", "sans", 20, 135, 105, "#324b3e", { tracking: 4 }).svg}
${type("Marie Belle", "roman", 142, 124, 266, "#162e27", { width: 546, tracking: -6 }).svg}
<g transform="rotate(-6 446 350)">
 ${type("D. Lariba", "signature", 110, 276, 373, "#764734", { width: 355 }).svg}
 <path class="swash" d="M202 399Q420 368 641 407Q539 397 474 402" stroke="#a17a46" stroke-width="2.5" fill="none" stroke-linecap="round"/>
</g>
${type("OPEN MY PORTFOLIO", "sans", 20, 137, 483, "#324b3e", { tracking: 2, width: 247 }).svg}
<path class="arrow" d="M408 481l19-19m-18 0h18v18" stroke="#243e36" stroke-width="2.7" fill="none"/>`,
);

for (const [i, [file, first, second]] of [
  ["shelf", "Selected", "work"],
  ["studio", "Inside my", "toolkit"],
  ["study", "Education", "& honors"],
  ["journal", "Beyond the", "screen"],
].entries()) {
  const heading = type(first, "roman", 78, 97, 86, "currentColor");
  const end = type(
    second,
    "italic",
    78,
    97 + heading.width + 18,
    86,
    "currentColor",
  );
  const rule = 97 + heading.width + 18 + end.width + 42;
  save(
    file,
    first + " " + second,
    120,
    `
 svg{color:#223e32}
 .number{color:#7d553e}
 @media(prefers-color-scheme:dark){svg{color:#f6f0e4}.number{color:#edc78b}}
 `,
    `<g class="number">${type("0" + (i + 1), "italic", 38, 2, 83, "currentColor").svg}</g>
 <path d="M70 40v52M${rule} 70H1115" stroke="#b99c70" stroke-width="1.4"/>
 ${heading.svg}${end.svg}
 ${star(1160, 69, 1.05)}`,
  );
}

save(
  "letter",
  "Send Marie Belle an email",
  240,
  `
 @media(prefers-reduced-motion:no-preference){
 .note{animation:lift 7s ease-in-out infinite}
 @keyframes lift{0%,15%,95%,100%{transform:translateY(7px)}38%,74%{transform:translateY(-29px)}}
 .thread{stroke-dasharray:3 10;animation:thread 1.1s linear infinite}
 @keyframes thread{to{stroke-dashoffset:-26}}
 }`,
  `<rect width="1200" height="240" fill="url(#cloth)"/><rect width="1200" height="240" fill="url(#weave)"/>
<rect x="18" y="18" width="1164" height="204" fill="none" stroke="#cfaf76"/>
${type("Get in touch", "signature", 115, 92, 154, "#fff8ea", { width: 462 }).svg}
<path class="thread" d="M615 142C792 205 851 40 752 59C694 71 700 184 935 133" fill="none" stroke="#efcc8c" stroke-width="2.7" stroke-linecap="round"/>
<g transform="rotate(7 1000 130)">
 <path d="M903 101L1000 42L1097 101V198H903Z" fill="#b89769"/>
 <g class="note"><rect x="917" y="74" width="165" height="100" fill="url(#paper)"/><path d="M936 100H1062M936 112H1040" stroke="#b49871" stroke-width="2"/></g>
 <path d="M903 101l97 51 97-51v97H903" fill="#e6d2b3"/>
 <path d="M903 198l97-61 97 61Z" fill="#f2e6d1" stroke="#bc9c6c"/>
 <circle cx="1000" cy="149" r="29" fill="#7b382e" stroke="#c0855b" stroke-width="2"/>
 <circle cx="1000" cy="149" r="24" fill="none" stroke="#b86e48"/>
 ${type("M", "roman", 32, 1000, 159, "#f9d59e", { center: true }).svg}
</g>
${star(598, 98, 0.78, "#ffe2a0")}
${star(875, 69, 0.66, "#f1ce93", true)}`,
);
