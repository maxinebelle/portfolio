import fs from "node:fs";
import { person, projects, school, skills } from "./app/content.ts";

const directory = "../maxinebelle/";
const path = directory + "README.md";
const root = "https://maxinebelle.github.io/portfolio/";
const site = (path) => new URL(path, root).href;
const link = (label, path) => `[${label}](${site(path)})`;
const project = (slug) =>
  link(projects.find((x) => x.slug === slug).title, slug + "/");
const queue = projects.find((x) => x.slug === "queuefree").links;
const resume = link("Résumé (PDF)", person.resume.slice(1));
const email = `[${person.email}](mailto:${person.email})`;
const preview = (file, target, alt, attrs = 'width="100%"') =>
  `<a href="${site(target)}"><img src="${file}" alt="${alt}" ${attrs}></a>`;

const profile = `<!-- portfolio:start -->

${preview("banner.jpg", "#top", person.name + " · View my portfolio in Cebu, Philippines")}
${preview("previews/interests.svg", "#skills", person.interests.join(" · "))}

<p align="center">
  <a href="${site("#top")}"><strong>Explore my portfolio</strong></a>　 ·　 <a href="${site("#work")}">Projects</a>　 ·　 <a href="${site("#honors")}">Certificates</a>　 ·　 <a href="${site("resume.pdf")}">Résumé</a>　 ·　 <a href="mailto:${person.email}">Email</a>
</p>

## Hello, I’m Marie Belle

${preview("previews/portrait.gif", "#about", "My portrait behind the opening window", 'align="right" width="23%"')}

${person.intro}

I’m looking for an **IT internship** where I can help build and test applications. For our SafeTrack capstone, I helped check whether guardians received an alert when a device entered or left a safe zone.

${person.outside}

<br clear="all">

## Selected work

${preview("previews/library.gif", "#work", "Animated bookshelf showing all four projects. Open the interactive project library.")}

| Project | What I worked on |
| --- | --- |
| **${project("safetrack")}** | Our team’s child safety prototype pairs a smartwatch with a guardian’s phone. My assigned modules covered device linking, location tracking and notification delivery. |
| **${project("queuefree")}** | A campus queuing app built with React and Firebase. Students can take a digital ticket, see their estimated wait and get an alert when their turn is near. [Live app](${queue["Live website"]}) · [Source](${queue["Source code"]}) |
| **${project("hotel")}** | An academic project where I studied how a PHP and Laravel application is organized. |
| **${link("RoomAR", "design/")}** | A Figma concept for exploring furniture and comparing finishes alongside a room preview. ${link("View the designs", "#designs")} |

<p align="center">
${preview("previews/design.gif", "#designs", "RoomAR interface studies in Figma", 'width="49%"')}
${preview("previews/notes.gif", "#notes", "Beyond the screen, my instant camera and personal photo journal", 'width="49%"')}
</p>

<p align="center"><a href="${site("#designs")}">Design explorations</a>　 ·　 <a href="${site("#notes")}">Personal notes</a></p>

## Skills & tools

- **Programming and web** — ${skills["Programming & web"]}
- **Databases** — ${skills.Databases}
- **Design and prototyping** — ${skills["Design & prototyping"]}
- **Development and version control** — ${skills["Development & version control"]}
- **Networking and simulation** — ${skills["Networking & simulation"]}

## Education & recognition

**BS in Information Technology** · Expected graduation in 2027<br>
${school}

- CHED Merit Scholarship grantee and Dean’s Lister, including a place in the top 20 first-year BSIT students on the Dean’s List for the first semester of 2023–2024.
- Third place in the UCLM UI/UX Figma Competition and participant in the 12th UC ICT Congress UI/UX Competition.
- CCS-CARES Secretary for 2024–2025 and volunteer for the College of Computer Studies’ Computer Literacy Program.

${link("Coursework and TOPCIT Level 2", "#education")} · ${link("Awards and certificates", "#honors")}

> *${person.motto}*

## Say hello

${person.location}<br>
${email} · ${resume} · ${link("Contact", "#contact")}

<!-- portfolio:end -->`;

if (process.argv.includes("--write")) {
  const current = fs.readFileSync(path, "utf8");
  const region = /<!-- portfolio:start -->[\s\S]*?<!-- portfolio:end -->/;
  if (!region.test(current))
    throw new Error("Missing portfolio markers in the profile README.");
  for (const [, file] of profile.matchAll(/<img src="([^"]+)"/g))
    fs.accessSync(directory + file);
  fs.writeFileSync(
    path,
    current.replace(region, () => profile).trimEnd() + "\n",
  );
} else console.log(profile);
