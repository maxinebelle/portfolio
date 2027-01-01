import fs from "node:fs";
import { person, projects, school, skills } from "./app/content.ts";
import { deansList, groups } from "./app/recognition.ts";

const directory = "../maxinebelle/";
const path = directory + "README.md";
const root = "https://maxinebelle-portfolio.vercel.app/";
const site = (target) => new URL(target, root).href;
const link = (label, target) => `[${label}](${site(target)})`;
const xml = (text) => text.replaceAll("&", "&amp;").replaceAll('"', "&quot;");

function image(file, target, alt, width = "100%", sources = []) {
  const img = `<img src="previews/${file}" alt="${xml(alt)}" width="${width}">`;
  const variants = sources
    .map(([media, src]) => `<source media="${media}" srcset="${src}">`)
    .join("");
  const content = variants ? `<picture>${variants}${img}</picture>` : img;
  return `<a href="${site(target)}">${content}</a>`;
}

const reduced = "(prefers-reduced-motion: reduce)";
const mobile = "(max-width: 640px)";
function movie(name, target, alt, width) {
  const sources = [];
  if (name === "about" || name === "contact") {
    sources.push([
      mobile + " and " + reduced,
      "previews/" + name + "-mobile-still.webp",
    ]);
    sources.push([mobile, "previews/" + name + "-mobile.webp"]);
  }
  sources.push([reduced, "previews/" + name + "-still.webp"]);
  return image(name + ".webp", target, alt, width, sources);
}
function fold(title, body) {
  return `<details>
<summary>${title}</summary>

${body}

</details>`;
}

function links(...groups) {
  // Keep project links in pairs when the README narrows to a phone column.
  const separator = groups.length > 1 ? "&nbsp;·&nbsp;" : " &thinsp;·&thinsp; ";
  const rows = groups.map((items) =>
    items
      .map(([label, target]) => `<a href="${site(target)}">${label}</a>`)
      .join(separator),
  );
  return '<p align="center">' + rows.join(" &emsp; ") + "</p>";
}

const shortTitles = { hotel: "Hotel&nbsp;Booking", design: "RoomAR" };
const projectLinks = projects.map(({ slug, title }) => [
  shortTitles[slug] ?? title,
  slug + "/",
]);
const queue = projects.find((p) => p.slug === "queuefree").links;
const work = `- **SafeTrack** · For our capstone, I worked on device pairing, location tracking and notifications. I tested whether a guardian’s phone received an alert when a child’s watch entered or left a safe zone.
- **QueueFree** · Students take a digital ticket and follow their place in a campus queue. The app uses React and Firebase. ${link("Try it", queue["Live website"])} · ${link("Source code", queue["Source code"])}
- **Hotel Booking System** · I studied how a Laravel application organizes its PHP code and how Jetstream and Livewire fit together.
- **RoomAR** · I designed six Figma screens for browsing furniture, previewing a room and comparing finishes.`;

const awards = groups
  .map(({ heading, entries }) => {
    const certificates = entries.flatMap((entry) =>
      entry.certs.map(({ file, title, term }) =>
        image(
          "certificates/" + file + ".webp",
          "certificates/" + file + ".webp",
          [entry.role, term ?? entry.detail, title].join(" · "),
          "31%",
        ),
      ),
    );
    return "**" + heading + "**\n\n" + certificates.join("\n");
  })
  .join("\n\n");

const toolkit = [
  "Programming & web",
  "Databases",
  "Design & prototyping",
  "Development & version control",
  "Networking & simulation",
]
  .map((label) => `- **${label}** — ${skills[label]}`)
  .join("\n");

const education = `**BS in Information Technology** · Expected graduation in 2027<br>
${school}

- **Dean’s Lister from ${deansList.years.toLowerCase()}** and CHED Merit Scholarship grantee. I placed in the top 20 among first-year BSIT Dean’s Listers in the first semester of AY 2023–2024.
- **Third place** in the UCLM UI/UX Figma Competition and participant in the 12th UC ICT Congress UI/UX Competition.
- **CCS-CARES Secretary** in AY 2024–2025 and volunteer with the Computer Literacy Program.

${link("Coursework & TOPCIT", "#education")} · ${link("Leadership & honors", "#honors")}

The Dean’s List Certificate of Achievement covers the ${deansList.certificateTerm.replace("First semester,", "first semester of")}. Select a certificate to see it at full size.

${awards}`;

const profile = `<!-- portfolio:start -->

${image("cover.webp", "#top", person.name + " · Open my portfolio", "100%", [[reduced, "banner.jpg"]])}
${image("interests.svg", "#skills", person.interests.join(" · "))}

${links([
  ["<strong>Open portfolio</strong>", "#top"],
  ["Résumé", person.resume],
  ["Email", "mailto:" + person.email],
])}

${movie("about", "#about", "Hello, I’m Marie Belle. I’m a fourth-year IT student in Cebu. I build and test software, from digital queues to smartwatch alerts.")}
${movie("work", "#work", "Selected work · Browse my interactive bookshelf")}

${links(projectLinks.slice(0, 2), projectLinks.slice(2))}

<p align="center">
${movie("roomar", "#designs", "Explore my RoomAR interface designs in Figma", "408")}
${movie("journal", "#notes", "Beyond the screen · Open my photo journal", "408")}
</p>

${links([
  ["Design explorations", "#designs"],
  ["Photo journal", "#notes"],
])}

${fold("<strong>My role in each project</strong>", work)}

${fold("<strong>Skills &amp; tools</strong>", toolkit + "\n\n" + link("Explore my toolkit", "#skills"))}

${fold("<strong>Education, honors &amp; certificates</strong>", education)}

${movie("contact", "mailto:" + person.email, "Say hello · I’m looking for an IT internship where I can help build and test software.")}

${links([
  [person.email, "mailto:" + person.email],
  ["Résumé (PDF)", person.resume],
])}

<!-- portfolio:end -->`;

if (process.argv.includes("--write")) {
  const current = fs.readFileSync(path, "utf8");
  const region = /<!-- portfolio:start -->[\s\S]*?<!-- portfolio:end -->/;
  if (!region.test(current))
    throw new Error("Missing portfolio markers in the profile README.");
  fs.mkdirSync(directory + "previews/certificates", { recursive: true });
  for (const entry of groups.flatMap((g) => g.entries)) {
    for (const { file } of entry.certs)
      fs.copyFileSync(
        "public/certificates/" + file + "-preview.webp",
        directory + "previews/certificates/" + file + ".webp",
      );
  }
  for (const [, file] of profile.matchAll(/(?:src|srcset)="([^"]+)"/g))
    fs.accessSync(directory + file);
  fs.writeFileSync(
    path,
    current.replace(region, () => profile).trimEnd() + "\n",
  );
} else console.log(profile);
