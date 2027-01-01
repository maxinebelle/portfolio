<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Publishing project changes

The owner wants completed work published as part of each task. Unless the owner asks to keep a change local, verify the result, commit the intended files and push the relevant repository. Use `main` for finished updates when appropriate. Check for incoming work and keep unrelated local changes and private files out of the commit. Never force-push.

The website lives in `maxinebelle/portfolio` and the profile in `maxinebelle/maxinebelle`. Keep the profile generator and generated README in sync when changing the profile. Check the public result at https://github.com/maxinebelle after profile updates.

For portfolio changes, confirm the latest revision is deployed at https://maxinebelle-portfolio.vercel.app/ and test the affected paths. If there is no automatic Vercel deployment, deploy the tested revision from the linked portfolio project with `npx vercel deploy --prod`. Report each successful push with its commit and tell the owner immediately if a push is blocked.
