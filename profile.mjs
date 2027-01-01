import fs from "node:fs";
import { person, projects, school, skills } from "./app/content.ts";
import { deansList, groups } from "./app/recognition.ts";

const directory = "../maxinebelle/";
const path = directory + "README.md";
const root = "https://maxinebelle-portfolio.vercel.app/";
const site = (target) => new URL(target, root).href;
const link = (label, target) => `[${label}](${site(target)})`;
const email = `[${person.email}](mailto:${person.email})`;
const xml = (text) => text.replaceAll("&", "&amp;").replaceAll('"', "&quot;");

function image(file, target, alt, width = "100%", still = "") {
  const img = `<img src="previews/${file}" alt="${xml(alt)}" width="${width}">`;
  const content = still
    ? `<picture><source media="(prefers-reduced-motion: reduce)" srcset="previews/${still}">${img}</picture>`
    : img;
  return `<a href="${site(target)}">${content}</a>`;
}
const movie = (name, target, alt, width) =>
  image(name + ".webp", target, alt, width, name + "-still.webp");
function fold(title, body) {
  return `<details>
<summary>${title}</summary>

${body}

</details>`;
}

const books = {
  safetrack: [
    "SafeTrack",
    "Smartwatch alerts",
    "Our team paired a child’s smartwatch with a guardian’s phone. I worked on device pairing, location tracking and notifications. I tested whether guardians received an alert both when the watch entered a safe zone and when it left.",
  ],
  queuefree: [
    "QueueFree",
    "Campus queues",
    "Students choose a campus office, take a digital ticket and follow their place in line. At the counter, staff can call and finish tickets for their window. The app uses React and Firebase.",
  ],
  hotel: [
    "Hotel Booking System",
    "Laravel",
    "I used this coursework project to study how a PHP application is organized and how Laravel, Jetstream and Livewire fit together.",
  ],
  design: [
    "RoomAR",
    "Furniture design in Figma",
    "I designed six Figma screens for a furniture catalog, room scanning, customization and saved designs. The prototype shows how someone could go from browsing a room to choosing a piece of furniture for it.",
  ],
};

const volumes = projects.map(({ slug, links }, i) => {
  const [name, subtitle, description] = books[slug];
  const actions = [link("View " + name + " ↗", slug + "/")];
  if (links?.["Live website"])
    actions.push(link("Live app", links["Live website"]));
  if (links?.["Source code"])
    actions.push(link("Source", links["Source code"]));
  const spread = image(
    "books/" + slug + ".webp",
    slug + "/",
    "Open the " + name + " case study",
    "520",
  );
  return fold(
    `<strong>0${i + 1}　${name}</strong> · ${subtitle}`,
    [`<p align="center">${spread}</p>`, description, actions.join(" · ")].join(
      "\n\n",
    ),
  );
});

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

const profile = `<!-- portfolio:start -->

${image("folio.svg", "#top", person.name + " · IT student in Cebu, Philippines · Open my portfolio")}

<p align="center">
  <a href="${site("#top")}"><strong>Portfolio</strong></a> &nbsp;·&nbsp; <a href="${site("#work")}">Projects</a> &nbsp;·&nbsp; <a href="${site(person.resume)}">Résumé</a> &nbsp;·&nbsp; <a href="mailto:${person.email}">Email</a>
</p>

I’m **Marie Belle**, a fourth-year IT student in Lapu-Lapu City, Cebu. I’m looking for an **IT internship** where I can help build and test software.

In ${link("QueueFree", "queuefree/")}, students can take a digital ticket and follow their place in line from anywhere on campus. For our ${link("SafeTrack", "safetrack/")} capstone, I tested whether a guardian’s phone received an alert when a child’s watch left a safe zone.

${image("shelf.svg", "#work", "01 · Selected work")}

${movie("library", "#work", "Open my interactive bookshelf on the website")}

Choose a title to open its pages here, or ${link("browse the bookshelf", "#work")}.

${volumes.join("\n\n")}

${image("studio.svg", "#skills", "02 · Inside my toolkit")}

I work with **JavaScript** on the web, **SQL** for data and **Figma** for interface design. In **RoomAR**, I put the material options beside the room preview so people could compare finishes without switching screens.

<p align="center">
${movie("design", "#designs", "Explore the RoomAR interface studies in my portfolio", "86%")}
</p>

${fold("<strong>Tools by category</strong>", toolkit + "\n\n" + link("View my skills", "#skills"))}

${image("study.svg", "#education", "03 · Education & honors")}

**BS in Information Technology**<br>
${school} · Expected graduation in 2027

- **Dean’s Lister from ${deansList.years.toLowerCase()}** and CHED Merit Scholarship grantee. I ranked among the top 20 first-year BSIT Dean’s Listers in the first semester of AY 2023–2024.
- **Third place** in the UCLM UI/UX Figma Competition. I also participated in the 12th UC ICT Congress UI/UX Competition.
- **CCS-CARES Secretary** in AY 2024–2025 and a volunteer with the Computer Literacy Program.

${fold(
  "<strong>Browse my certificates</strong>",
  `The Dean’s List Certificate of Achievement covers the ${deansList.certificateTerm.replace("First semester,", "first semester of")}. Select any document to see it at full size.

${awards}`,
)}

${link("Coursework & TOPCIT", "#education")} · ${link("Honors & service", "#honors")}

${image("journal.svg", "#notes", "04 · Beyond the screen")}

I write things down when I’m overthinking. On quieter evenings, I pick up a book or watch a horror movie that makes the evening a little less quiet.

<p align="center">
${movie("notes", "#notes", "Open my instant-camera journal", "59%")}
${movie("portrait", "#about", "The portrait window in my portfolio", "39%")}
</p>

<p align="center"><a href="${site("#notes")}">Photo journal</a> &nbsp;·&nbsp; <a href="${site("#about")}">About me</a></p>

${image("letter.svg", "mailto:" + person.email, "Get in touch · Email Marie Belle")}

${email} · ${link("Résumé", person.resume)}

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
