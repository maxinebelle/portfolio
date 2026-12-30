"use client";
import Image from "next/image";
import { basePath } from "./paths";
import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, X } from "lucide-react";
import { honors, school } from "./content";

const groups = [
  {
    heading: "Academic honors",
    entries: [
      {
        role: "Dean’s List",
        detail: "First semester, AY 2024–2025",
        certs: [
          {
            file: "deans-list",
            title: "Certificate of Achievement",
            date: "19 September 2025",
          },
        ],
      },
      {
        role: "Top 20 BSIT-1 Dean’s Listers",
        detail: "First semester, AY 2023–2024",
        certs: [
          {
            file: "academic-excellence",
            title: "Academic Excellence Award",
            date: "21 September 2024",
          },
        ],
      },
    ],
  },
  {
    heading: "Leadership & service",
    entries: [
      {
        role: "Computer Literacy Program",
        detail: "Volunteer",
        certs: [
          {
            file: "literacy",
            title: "Certificate of Appreciation",
            date: "27 July 2026",
          },
        ],
      },
      {
        role: "CCS-CARES Secretary",
        detail: "AY 2024–2025",
        certs: [
          {
            file: "service",
            title: "Certificate of Recognition",
            date: "19 September 2025",
          },
          {
            file: "leadership",
            title: "Leadership Award",
            date: "21 September 2024",
          },
        ],
      },
    ],
  },
  {
    heading: "Design competitions",
    entries: [
      {
        role: "12th UC ICT Congress",
        detail: "UI/UX Competition participant",
        certs: [
          {
            file: "congress",
            title: "Certificate of Participation",
            date: "21 April 2026",
          },
        ],
      },
      {
        role: "UI/UX Figma Competition",
        detail: "Third place · UCLM",
        certs: [
          {
            file: "figma",
            title: "Certificate of Appreciation",
            date: "3 March 2026",
          },
        ],
      },
    ],
  },
];
const archive = groups.flatMap((group) =>
  group.entries.flatMap((entry) =>
    entry.certs.map((cert) => ({
      ...cert,
      role: entry.role,
      detail: entry.detail,
    })),
  ),
);
export function Certificates() {
  const viewer = useRef<HTMLDialogElement>(null);
  const [selected, select] = useState(0);
  const current = archive[selected];
  const change = (n: number) =>
    select((i) => (i + n + archive.length) % archive.length);
  return (
    <>
      <div className="honorGrid">
        {groups.map(({ heading, entries }, index) => (
          <div className="certificateGroup" key={heading}>
            <h4>
              <small>0{index + 1}</small>
              {heading}
            </h4>
            {entries.map(({ role, detail, certs }) => (
              <div key={role} className="award">
                <h5>{role}</h5>
                <p>{detail}</p>
                {certs.map(({ file, title, date }) => (
                  <button
                    type="button"
                    key={file}
                    aria-label={`View ${title} for ${role}, ${date}`}
                    aria-haspopup="dialog"
                    onClick={() => {
                      select(archive.findIndex((item) => item.file === file));
                      viewer.current?.showModal();
                    }}
                  >
                    <Image
                      src={`${basePath}/certificates/${file}-preview.webp`}
                      width={440}
                      height={330}
                      alt=""
                    />
                    <span>
                      {title}
                      <time>{date}</time>
                    </span>
                    <ArrowUpRight aria-hidden="true" size={17} />
                  </button>
                ))}
              </div>
            ))}
          </div>
        ))}
      </div>
      <ul className="otherHonors">
        {[honors[0], honors[3], honors[4]].map((text) => (
          <li key={text}>{text}</li>
        ))}
      </ul>
      <dialog
        className="certificateViewer"
        aria-labelledby="certificateName"
        ref={viewer}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") change(1);
          if (e.key === "ArrowLeft") change(-1);
        }}
        onClick={(e) => {
          if (e.target === viewer.current) viewer.current.close();
        }}
      >
        <div className="documentCaption">
          <div aria-live="polite">
            <small>
              {current.title}　/　{current.date}
            </small>
            <h4 id="certificateName">
              {current.role} · {current.detail}
            </h4>
          </div>
          <button
            aria-label="Close certificate"
            onClick={() => viewer.current?.close()}
          >
            <X />
          </button>
        </div>
        <div className="documentPage">
          <Image
            key={current.file}
            width={2100}
            height={1575}
            src={`${basePath}/certificates/${current.file}.webp`}
            alt={`${current.title} for Marie Belle Lariba, ${current.file === "congress" ? "University of Cebu" : school}, College of Computer Studies`}
          />
        </div>
        <div className="documentNav">
          <button aria-label="Previous certificate" onClick={() => change(-1)}>
            <ArrowLeft />
          </button>
          <span>
            {selected + 1} / {archive.length}
          </span>
          <a
            href={`${basePath}/certificates/${current.file}.webp`}
            target="_blank"
            rel="noopener noreferrer"
          >
            Full size ↗
          </a>
          <button aria-label="Next certificate" onClick={() => change(1)}>
            <ArrowRight />
          </button>
        </div>
      </dialog>
    </>
  );
}
