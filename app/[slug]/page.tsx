import Image from "next/image";
import { basePath, projectPath } from "../paths";
import { projects } from "../content";
import { Gallery } from "../interactive";
import { notFound } from "next/navigation";
type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}
async function lookup({ params }: Props) {
  const { slug } = await params;
  return projects.find((p) => p.slug === slug) ?? notFound();
}
export async function generateMetadata(props: Props) {
  const p = await lookup(props);
  return {
    title: p.title,
    description: p.summary,
    alternates: {
      canonical: process.env.SITE_URL
        ? new URL(p.slug + "/", process.env.SITE_URL).href
        : undefined,
    },
  };
}
export default async function Case(props: Props) {
  const p = await lookup(props),
    next = projects[(projects.indexOf(p) + 1) % projects.length];
  return (
    <section className={p.slug === "design" ? "case studio" : "case"}>
      <a href={basePath + "/#work"}>← Selected work</a>
      <small>{p.category}</small>
      <h1>
        {p.slug === "safetrack" && (
          <Image
            className="watchMark"
            src={basePath + "/safetrack-mark.svg"}
            width={110}
            height={110}
            alt=""
          />
        )}
        {p.title}
      </h1>
      <p>{p.summary}</p>
      {Object.entries(p.links || {}).map(([label, url]) => (
        <a className="action" href={url} key={url}>
          {label} ↗
        </a>
      ))}
      {p.slides?.length ? (
        <Gallery
          slides={p.slides}
          mode={p.slug === "queuefree" ? "phone" : "mosaic"}
        />
      ) : (
        p.slug === "safetrack" && (
          <figure>
            <small>Concept illustration　/　System components</small>
            <div>Smartwatch + optional child phone</div>↕
            <div>Cloud backend ↔ AI anomaly detection service</div>↕
            <div>Guardian app　/　Responsive admin dashboard</div>
          </figure>
        )
      )}
      {p.sections.map(([title, ...copy]) => (
        <div className="row" key={title}>
          <h2>{title}</h2>
          <div>
            {copy.map((t) => (
              <p key={t}>{t}</p>
            ))}
          </div>
        </div>
      ))}
      <a className="action" href={projectPath(next.slug)}>
        Next　/　{next.title} →
      </a>
    </section>
  );
}
