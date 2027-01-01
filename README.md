<h1 align="center">Marie Belle D. Lariba</h1>

<p align="center"><strong>Fourth-year Information Technology student · Cebu, Philippines</strong></p>

<p align="center">
  I built a portfolio you can browse like a bookshelf. Choose a book to explore a project, flip through my Figma designs or press the shutter to see my photo journal.
</p>

<h3 align="center"><a href="https://maxinebelle-portfolio.vercel.app/">Open the interactive portfolio ↗</a></h3>

<p align="center">
  <a href="https://maxinebelle-portfolio.vercel.app/#top">Skip the intro</a>　 ·　 <a href="https://maxinebelle-portfolio.vercel.app/#work">Projects</a>　 ·　 <a href="https://maxinebelle-portfolio.vercel.app/#honors">Honors</a>　 ·　 <a href="https://maxinebelle-portfolio.vercel.app/resume.pdf">Résumé</a>　 ·　 <a href="https://github.com/maxinebelle">GitHub profile</a>
</p>

<a href="https://maxinebelle-portfolio.vercel.app/#work"><picture><source media="(prefers-reduced-motion: reduce)" srcset="https://raw.githubusercontent.com/maxinebelle/maxinebelle/main/previews/library-still.webp"><img width="100%" src="https://raw.githubusercontent.com/maxinebelle/maxinebelle/main/previews/library.webp" alt="Open my interactive bookshelf featuring SafeTrack, QueueFree, Hotel Booking System and RoomAR"></picture></a>

## Projects

**[SafeTrack](https://maxinebelle-portfolio.vercel.app/safetrack/)** · Team capstone<br>
Our prototype connects a child’s smartwatch to a guardian’s phone. I worked on device pairing, tracking and notifications. I tested whether entering or leaving a safe zone triggered an alert.

**[QueueFree](https://maxinebelle-portfolio.vercel.app/queuefree/)** · React and Firebase<br>
A campus queueing app that lets students take a digital ticket and follow their wait from their phones. [Try the app](https://queuefree-six.vercel.app/) · [Source](https://github.com/maxinebelle/queuefree)

**[Hotel Booking System](https://maxinebelle-portfolio.vercel.app/hotel/)** · PHP and Laravel<br>
An academic project where I studied the structure of a Laravel application.

**[RoomAR](https://maxinebelle-portfolio.vercel.app/design/)** · UI/UX design<br>
Six Figma screens explore how to browse furniture and compare finishes alongside a room preview.

## Inside the portfolio

Next.js generates the home page and four case studies. The interactive sections support touch, keyboard navigation and reduced motion.

- [About](app/AboutPortrait.tsx) pairs the hinged window with [portrait reactions](app/LivingPhoto.tsx).
- [Interactive components](app/interactive.tsx) include the instant camera, bookshelf, design spreads and mobile menu.
- [Portfolio content](app/content.ts) holds the biography, projects, coursework and skills. [Honors](app/recognition.ts) records recognition and the terms covered by individual certificates.
- [The opening animation](app/Prologue.tsx) uses a canvas and a local sprite sheet. The hamster, camera, textures and portrait expressions include AI-generated artwork. The resting portrait uses the original photo. Some project marks are illustrative recreations.

<details>
<summary><strong>Run and test the site locally</strong></summary>

Use Node.js 24 and npm.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). For a production build, run the following commands.

```sh
npm run lint
npm run typecheck
npm run build
npm start
```

With the site running, use `npm test` in another terminal for Playwright and axe checks in Microsoft Edge. The tests cover responsive layouts, keyboard navigation, certificate controls, project galleries and the résumé download. Screenshots stay in the ignored `.local/` directory.

Run `node motion-tests.mjs` for Edge. For Firefox, install the Playwright browser with `npx playwright install firefox` and run `node motion-tests.mjs --firefox`. Set `TEST_URL` to check another deployment.

</details>

<details>
<summary><strong>Publishing and maintaining the profile</strong></summary>

[Vercel](https://maxinebelle-portfolio.vercel.app/) serves the Next.js site at the root of the domain. The production address supplies the canonical URLs, social preview and sitemap. To deploy manually from the linked project, use `npx vercel deploy --prod`. Keep drafts, local credentials and private source documents outside `public/`.

The [Pages workflow](.github/workflows/pages.yml) also runs on pushes to `main` to preserve the [original link](https://maxinebelle.github.io/portfolio/). It uses `npm run build:pages` to generate a static export under `/portfolio/`.

The [GitHub profile](https://github.com/maxinebelle) lives in a sibling repository. With this site running on port 3000, use `node scripts/profile-cover.mjs` for the landing page and `node scripts/profile-preview.mjs` for the remaining animations. Run `npm run profile` to preview the Markdown or `npm run profile -- --write` to update the marked section and copy certificate thumbnails. See [profile maintenance](https://github.com/maxinebelle/maxinebelle/blob/main/MAINTENANCE.md) for details.

</details>
