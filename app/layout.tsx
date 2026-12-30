import "@fontsource/cormorant-garamond/latin-400.css";
import { basePath } from "./paths";
import "@fontsource/cormorant-garamond/latin-400-italic.css";
import "@fontsource-variable/manrope/index.css";
import "@fontsource/allura/latin-400.css";
import "./style.css";
import "./motion.css";
import "./editorial.css";
import "./exhibition.css";
import "./personal.css";
import "./edition.css";
import "./opening.css";
import "./studio.css";
import "./darkroom.css";
import "./credentials.css";
import { Download } from "lucide-react";
import { Motion } from "./motion";
import { Header, CopyEmail } from "./interactive";
import { person as p } from "./content";

export const metadata = {
  metadataBase: process.env.SITE_URL
    ? new URL(process.env.SITE_URL)
    : undefined,
  title: {
    default: p.name + " — Personal Portfolio",
    template: "%s — " + p.name,
  },
  description: p.intro,
  ...(process.env.SITE_URL
    ? { openGraph: { images: [new URL("cover.jpg", process.env.SITE_URL)] } }
    : {}),
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body id="top">
        <a className="skip" href="#main">
          Skip to content
        </a>
        <Header />
        <main id="main">{children}</main>
        <footer id="contact">
          <div className="farewell">
            <div>
              <small>Contact　/　Cebu, Philippines</small>
              <h2>
                Say <i>hello.</i>
              </h2>
            </div>
            {p.email && (
              <a
                className="letter"
                href={"mailto:" + p.email}
                aria-label="Send Marie Belle an email"
              >
                <span className="letterFold" aria-hidden="true" />
                <span className="letterNote" aria-hidden="true">
                  Dear Belle,
                </span>
                <span className="letterFront" aria-hidden="true" />
                <span className="letterSeal" aria-hidden="true">
                  MB
                </span>
              </a>
            )}
            <p>
              I’m looking for an IT internship. If there’s a place on your team
              for a student who enjoys building and testing software, I’d love
              to hear from you.
            </p>
          </div>
          <div className="line">
            {p.email && (
              <>
                <a href={"mailto:" + p.email}>{p.email}</a>
                <CopyEmail />
              </>
            )}
            <a href={p.github}>GitHub ↗</a>
            {p.linkedin && <a href={p.linkedin}>LinkedIn ↗</a>}
            {p.resume && (
              <a
                className="resumeDownload"
                href={basePath + p.resume}
                download="Marie-Belle-Lariba-Resume.pdf"
              >
                Download résumé <Download size={18} aria-hidden="true" />
              </a>
            )}
            <a href="#top">Back to top ↑</a>
          </div>
          <div className="end">
            <small>
              © {new Date().getFullYear()} {p.name}
            </small>
            <span aria-hidden="true">✧</span>
            <small>Thank you for visiting.</small>
          </div>
        </footer>
        <Motion />
      </body>
    </html>
  );
}
