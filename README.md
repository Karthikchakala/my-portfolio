# Karthik Chakala, portfolio

Source of [karthik-chakala.vercel.app](https://karthik-chakala.vercel.app): eight case studies, two résumés and a contact form.

The design alternates black and white chapters, set in Onest, with one warm light as the main colour. Section headings fill with a muted blue, rose and amber as they are scrolled, and their letters turn up into place one after another (`src/components/ui/Rise.tsx`). The ring of light on the opening screen is a small WebGL drawing (`src/components/ui/Light.tsx`). The rest of the movement comes from the projects: recordings and screens of the real applications, and architecture diagrams with requests travelling along them. Looping motion can be paused, and it is off for visitors who ask for reduced motion.

The Deskline film shows the real interface replaying answers recorded in that project's evaluation run, with shortened delays.

The assistant in the bottom-right corner (also Ctrl+K or `/`) looks up its answers in this site's own data (`src/lib/ask.ts`). It is not a language model: it needs no API key, sends nothing to a server, and says so when something is not on the site.

## Run it

Needs Node.js 20.9 or later.

```bash
npm install
npm run dev
```

`npm run build` type-checks and builds. `npm run lint` runs ESLint.

## Environment variables

Put these in `.env.local` in the project root (not in `src/`), and in the Vercel project settings.

| Name | Needed | What it does |
| --- | --- | --- |
| `EMAIL_USER` | For the contact form | Gmail address that sends and receives the messages |
| `EMAIL_PASS` | For the contact form | Gmail app password, not the account password |
| `SMTP_URL` | No | Sends through another mail provider instead of Gmail. `EMAIL_USER` is still the recipient |
| `GITHUB_TOKEN` | No | Raises the GitHub API rate limit |

Without the email variables the form says it is unavailable and offers the visitor's text as an email instead.

## Change the content

| To change | Edit |
| --- | --- |
| Projects and case studies | `src/data/projects.ts` |
| Skills | `src/data/stack.ts` |
| Bubbles in the GitHub section | Nothing: they are read from each project's repository. `src/data/repo-trees.json` is the saved copy used when GitHub is down |
| Headline, showcase, education, links, résumés | `src/data/site.ts` |
| Timeline order | `lastCommit` on each project in `src/data/projects.ts`, taken from its GitHub repository |
| Certificate images | `public/images/certificates/`, listed in `src/data/site.ts` |
| Site symbol | `src/components/ui/Mark.tsx`, with matching `icon.svg`, `apple-icon.png` and `favicon.ico` in `src/app/` |
| Résumé PDFs | Replace the files in `public/`, keeping the names. Refresh the previews in `public/images/` too |

Every claim should point to something in a public repository. Give each project at least one entry under `limits`.

## Built with

Next.js (App Router), React, TypeScript, plain CSS and Nodemailer. No animation or component library.
