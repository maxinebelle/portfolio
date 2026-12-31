import fs from "node:fs";
import { person, projects, school, skills } from "./app/content.ts";
import { deansList, groups } from "./app/recognition.ts";

const directory = "../maxinebelle/";
const path = directory + "README.md";
const root = "https://maxinebelle-portfolio.vercel.app/";
const site = (path) => new URL(path, root).href;
const link = (label, path) => `[${label}](${site(path)})`;
const email = `[${person.email}](mailto:${person.email})`;
const queue = projects.find((x) => x.slug === "queuefree").links;
const image = (file, target, alt, width = "100%", still = "") => {
  const img = `<img src="${file}" alt="${alt}" width="${width}">`;
  const contents = still
    ? `<picture><source media="(prefers-reduced-motion: reduce)" srcset="${still}">${img}</picture>`
    : img;
  return `<a href="${site(target)}">${contents}</a>`;
};
const movie = (name, target, alt, width) =>
  image(
    "previews/" + name + ".webp",
    target,
    alt,
    width,
    "previews/" + name + "-still.webp",
  );
const shortcuts = [
  ["about", "#about", "About Marie Belle"],
  ["projects", "#work", "Browse the bookshelf"],
  ["journal", "#notes", "Open my photo journal"],
  ["design", "#designs", "Explore RoomAR"],
  ["skills", "#skills", "Skills and tools"],
  ["honors", "#honors", "Honors and certificates"],
  ["resume", person.resume, "View my résumé (PDF)"],
  ["contact", "#contact", "Get in touch"],
];
const books = [
  [
    "SafeTrack",
    "A smartwatch and a guardian’s phone",
    "I worked on device pairing, location tracking and notifications for our team’s child safety prototype. I tested whether a guardian received an alert when a device entered or left a safe zone.",
  ],
  [
    "QueueFree",
    "A digital ticket for campus offices",
    "Students choose an office, take a ticket and see their place in line. Staff can call the next ticket at their window. The app uses React and Firebase.\n\n[Try QueueFree](" +
      queue["Live website"] +
      ") · [View source](" +
      queue["Source code"] +
      ")",
  ],
  [
    "Hotel Booking System",
    "Inside a Laravel application",
    "I used this coursework project to study how a PHP application is organized and how Laravel, Jetstream and Livewire fit together.",
  ],
  [
    "RoomAR",
    "Choosing furniture in a room preview",
    "I designed six Figma screens for browsing furniture, scanning a room and saving designs. The furniture builder keeps the preview beside the finish options so you can compare materials without leaving the room.",
  ],
];
function fold(title, body) {
  return `<details>
<summary>${title}</summary>

${body}

</details>`;
}
const bookList = books.map(([name, subtitle, description], index) => {
  const slug = projects[index].slug;
  return fold(
    `<strong>0${index + 1}　${name}</strong>　·　${subtitle}`,
    [
      '<p align="center">' +
        image(
          "previews/books/" + slug + ".webp",
          slug + "/",
          "Open the " + name + " case study",
          "520",
        ) +
        "</p>",
      description,
      link("Open " + name + " ↗", slug + "/"),
    ].join("\n\n"),
  );
});
const awards = groups
  .map(({ heading, entries }) => {
    const certificates = entries.flatMap((entry) =>
      entry.certs.map(({ file, title, term }) => {
        const caption =
          entry.role + " · " + (term ?? entry.detail) + " · " + title;
        return image(
          "previews/certificates/" + file + ".webp",
          "certificates/" + file + ".webp",
          caption,
          "31%",
        );
      }),
    );
    return "**" + heading + "**\n\n" + certificates.join("\n");
  })
  .join("\n\n");
const toolkit = Object.entries(skills)
  .slice(0, 5)
  .map(([title, value]) => "- **" + title + "** — " + value)
  .join("\n");
const profile = `<!-- portfolio:start -->

${image("previews/cover.webp", "#top", person.name + " · Open my portfolio", "100%", "banner.jpg")}
${image("previews/interests.svg", "#skills", person.interests.join(" · "))}

<p align="center">
${shortcuts.map(([name, target, alt]) => image("previews/shortcuts/" + name + ".svg", target, alt, "74")).join("\n")}
</p>

<p align="center">
  <a href="${site("#top")}"><strong>Open portfolio</strong></a> &nbsp;·&nbsp; <a href="${site(person.resume)}">Résumé</a> &nbsp;·&nbsp; <a href="mailto:${person.email}">Email</a>
</p>

<p align="center">
${image("previews/hello.svg", "#about", "Hi, I’m Marie Belle, a fourth-year IT student in Cebu looking for an internship in software development or testing.", "70%")}
${movie("portrait", "#about", "Open the portrait window and meet Marie Belle", "28%")}
</p>

${fold("<strong>More about me</strong>", person.intro + "\n\n" + person.outside)}

## Selected work

${movie("library", "#work", "The four volumes on my bookshelf. Open the interactive library.")}

Open a book below to read about my work, or [browse the interactive shelf](${site("#work")}).

${bookList.join("\n\n")}

<p align="center">
${movie("design", "#designs", "RoomAR interface studies in Figma", "49%")}
${movie("notes", "#notes", "Beyond the screen, my instant camera and photo journal", "49%")}
</p>

<p align="center"><a href="${site("#designs")}">View designs</a>　 ·　 <a href="${site("#notes")}">Photo journal</a></p>

## Skills &amp; tools

${image("previews/tools.svg", "#skills", "My development, database, design and networking tools. Expand the list below for the text version.")}

${fold("<strong>View tools by category</strong>", toolkit + "\n\n" + link("Explore my skills ↗", "#skills"))}

## Education &amp; recognition

**BS in Information Technology** · Expected graduation in 2027<br>
${school}

**Dean’s Lister from ${deansList.years.toLowerCase()}** · CHED Merit Scholarship grantee

I ranked among the top 20 first-year BSIT Dean’s Listers in the first semester of AY 2023–2024.

${fold(
  "<strong>Leadership, design competitions and seven certificates</strong>",
  `I served as CCS-CARES Secretary in AY 2024–2025 and volunteered with the Computer Literacy Program. I placed third in the UCLM UI/UX Figma Competition and participated in the 12th UC ICT Congress UI/UX Competition.

Select a certificate to view it at full size. The Dean’s List Certificate of Achievement covers the ${deansList.certificateTerm.replace("First semester,", "first semester of")}.

${awards}`,
)}

${link("Coursework & TOPCIT", "#education")} · ${link("View honors", "#honors")}

## GitHub activity

${image("https://raw.githubusercontent.com/maxinebelle/maxinebelle/readme-activity/calendar.svg", person.github + "/portfolio/commits/main/", "Daily GitHub contribution calendar. Open my portfolio commit history.")}

Each tile represents one day. Taller buildings mark days with more contributions. [View portfolio commits ↗](${person.github}/portfolio/commits/main/)

## Say hello

I’m looking for an **IT internship** where I can help build and test applications.

${email} · ${link("Résumé", person.resume)}

> *${person.motto}*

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
    if (!file.startsWith("https://")) fs.accessSync(directory + file);
  fs.writeFileSync(
    path,
    current.replace(region, () => profile).trimEnd() + "\n",
  );
} else console.log(profile);
