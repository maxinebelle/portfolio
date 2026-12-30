import { Certificates } from "./Certificates";
import { basePath } from "./paths";
import Image from "next/image";
import { AboutPortrait } from "./AboutPortrait";
import {
  person as p,
  skills,
  school,
  milestones,
  photos,
  projects,
} from "./content";
import { Strip, Stack, Gallery, Opening } from "./interactive";
import {
  CodeXml,
  GitBranch,
  Database,
  PenTool,
  Network,
  Layers,
  BookOpen,
  Users,
} from "lucide-react";
const symbols = [
  CodeXml,
  GitBranch,
  Database,
  PenTool,
  Network,
  Layers,
  BookOpen,
  Users,
];
export const metadata = { alternates: { canonical: process.env.SITE_URL } };
export default function Home() {
  return (
    <>
      <Opening />
      <div className="hero">
        <div className="border">
          <small>{p.title}</small>
          <small>{p.location}</small>
          {p.hero && (
            <div className="portrait">
              <Image
                src={basePath + "/" + p.hero + ".webp"}
                fill
                preload
                alt="Marie Belle resting her cheek on her hand in a white shirt"
              />
            </div>
          )}
          <h1 aria-label={p.name}>
            {["MARIE", "BELLE"].map((word, j) => (
              <span key={word}>
                {[...word].map((l, i) => (
                  <b
                    key={i}
                    style={{
                      animationDelay:
                        "calc(var(--start, 0s) + " + (i + j * 5) * 0.05 + "s)",
                    }}
                  >
                    {l}
                  </b>
                ))}
              </span>
            ))}
            <i>D. Lariba</i>
          </h1>
          <div className="lede">
            I’m a fourth-year IT student exploring how software can make
            everyday tasks easier.
          </div>
          <div className="cta">
            <a className="action" href="#work">
              View my work ↘
            </a>
            <a href="#contact">Contact ↗</a>
          </div>
        </div>
        <a className="scroll" href="#about">
          Scroll to explore　↓
        </a>
      </div>
      <Strip />
      <section id="about" className="split">
        {p.about && <AboutPortrait src={basePath + "/" + p.about + ".webp"} />}
        <div>
          <small>01　/　About me</small>
          <h2>
            Hello, I’m <i>Marie Belle.</i>
          </h2>
          <p>{p.intro}</p>
          <p>{p.outside}</p>
        </div>
      </section>
      <section id="notes" className="notes">
        <small>Personal notes　/　INFJ-T</small>
        <h2>
          Beyond the <em>screen.</em>
        </h2>
        {photos.length > 0 && <Gallery slides={photos} mode="personal" />}
      </section>
      <section id="work">
        <small>02　/　Project library</small>
        <h2>
          Selected <i>Work.</i>
        </h2>
        <Stack />
      </section>
      <section id="designs" className="studio">
        <small>Figma　/　Interface concepts</small>
        <h2>
          Design <em>Explorations.</em>
        </h2>
        <Gallery slides={projects[3].slides!} mode="mosaic" />
      </section>
      <section id="skills">
        <small>03　/　Toolkit</small>
        <h2>
          Skills &amp; <em>Tools.</em>
        </h2>
        <p>
          These are tools I’ve used in coursework and projects, along with
          subjects I’m still exploring.
        </p>
        <div className="toolkit">
          {Object.entries(skills).map(([k, v], i) => {
            const Icon = symbols[i] ?? BookOpen;
            return (
              <details key={k}>
                <summary>
                  <Icon size={32} strokeWidth={1.25} aria-hidden="true" />
                  {k}
                </summary>
                <p>{v}</p>
              </details>
            );
          })}
        </div>
      </section>
      <section id="education" className="learning">
        <small>04　/　Education & credentials</small>
        <h2>
          Learning &amp; <em>Milestones.</em>
        </h2>
        <div className="journey">
          <div className="degree">
            <small>University　/　Cebu</small>
            <h3>{school}</h3>
            <span aria-hidden="true">2027</span>
            <small>Expected graduation</small>
          </div>
          <div className="timeline">
            {milestones.map(([date, title, url]) => (
              <div className="row" key={title}>
                <small>{date}</small>
                {url ? <a href={url}>{title} ↗</a> : title}
              </div>
            ))}
          </div>
        </div>
        <h3 id="honors" className="honorTitle">
          Leadership &amp; <em>honors.</em>
        </h3>
        <Certificates />
      </section>
      <blockquote>
        <small>My motto</small>
        <span>
          {p.motto.split(" ").map((word, n) => (
            <span key={n}>{word} </span>
          ))}
        </span>
        <svg viewBox="0 0 380 34" aria-hidden="true">
          <path d="M4 26Q149 -5 362 12Q391 16 353 17Q258 16 176 28" />
        </svg>
      </blockquote>
    </>
  );
}
