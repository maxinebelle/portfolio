"use client";
import Image from "next/image";
import { basePath } from "./paths";
import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, X } from "lucide-react";
import { groups } from "./recognition";
import { honors, school } from "./content";

const archive = groups.flatMap((group) =>
  group.entries.flatMap((entry) =>
    entry.certs.map((cert) => ({
      ...cert,
      role: entry.role,
      detail: cert.term ?? entry.detail,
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
                {certs.map(({ file, title, date, term }) => (
                  <button
                    type="button"
                    key={file}
                    aria-label={`View ${title} for ${role}, ${term ?? detail}, issued ${date}`}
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
                      {term && <span className="certificateTerm">{term}</span>}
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
