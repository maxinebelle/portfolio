# Marie Belle D. Lariba · Portfolio

[Visit the portfolio](https://maxinebelle.github.io/portfolio/) · [Skip the intro](https://maxinebelle.github.io/portfolio/#top) · [GitHub profile](https://github.com/maxinebelle) · [Résumé](https://maxinebelle.github.io/portfolio/resume.pdf)

[![Marie Belle’s portfolio cover](public/cover.jpg)](https://maxinebelle.github.io/portfolio/)

I’m a fourth-year IT student in Cebu. I built this portfolio around a bookshelf, a photo journal and a collection of interface studies. Each book opens a project with its own shareable page.

| Project | What you’ll find |
| --- | --- |
| [SafeTrack](https://maxinebelle.github.io/portfolio/safetrack/) | My role in a smartwatch and mobile child safety capstone, including location tracking and alert testing. |
| [QueueFree](https://maxinebelle.github.io/portfolio/queuefree/) | A walkthrough of digital tickets and campus office queues, built with React and Firebase. |
| [Hotel Booking System](https://maxinebelle.github.io/portfolio/hotel/) | A PHP and Laravel coursework project. |
| [RoomAR](https://maxinebelle.github.io/portfolio/design/) | Six Figma screens exploring a furniture catalog, room scanning and custom finishes. |

## How it works

Next.js statically generates the five pages. React and TypeScript handle the interactive galleries, dialogs and keyboard controls. CSS animates the portrait shutters and book covers. A canvas draws the opening sequence. Visitors can skip it, open a section directly or use their system’s reduced motion setting.

- [About](app/AboutPortrait.tsx) pairs the hinged window with [portrait reactions](app/LivingPhoto.tsx).
- [Interactive components](app/interactive.tsx) include the instant camera, bookshelf, design spreads and mobile menu.
- [Content](app/content.ts) holds the biography, links, projects, coursework and skills. [Certificates](app/Certificates.tsx) groups the seven documents by achievement.
- [The opening](app/Prologue.tsx) uses a local sprite sheet. The hamster, camera, textures and portrait expressions include AI-generated artwork. The resting portrait uses the original photo. Some project marks are illustrative recreations.

## Run locally

Use Node.js 24 and npm.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). For a local production server, run `npm run build` and then `npm start`.

## Check a change

```sh
npm run lint
npm run typecheck
npm run build:pages
```

With the site running, use `npm test` for Playwright and axe checks in Microsoft Edge. The tests cover responsive layouts, keyboard navigation, image loading, certificate controls, project galleries and the résumé download. Screenshots stay in the ignored `.local/` directory.

Run `node motion-tests.mjs` for Edge. For Firefox, install the Playwright browser with `npx playwright install firefox` and run `node motion-tests.mjs --firefox`. Set `TEST_URL` to test another deployment.

## Publishing

The [Pages workflow](.github/workflows/pages.yml) runs on pushes to `main`. It installs locked dependencies, checks the code, builds the static export and publishes `out/` to GitHub Pages. The production base path is `/portfolio`. Keep local drafts, source documents and private details outside `public/`.

The [profile README](https://github.com/maxinebelle/maxinebelle) lives in a separate repository. Run `npm run profile` to preview its Markdown. With that repository cloned alongside this one, `npm run profile -- --write` updates the marked section. Review its screenshots and animated previews separately before committing.
