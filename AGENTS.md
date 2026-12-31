# Spirket Flow

Flowcharts and organization charts for React, Vue and plain JavaScript, in one npm package: `@spirket/flow`. This file is for changing the package. To use it, read `README.md`.

Run dependency installation, builds, tests and services in this project's Docker Compose container. If Compose fails, ask before using an alternative.

## Layout

| Path | Has |
| --- | --- |
| `src/layout.ts` | Where each card goes, and an organization as a graph. It needs no DOM |
| `src/index.ts` | The viewer: drawing, camera, search, story and folding |
| `src/react.ts`, `src/vue.ts` | The two adapters. They only create and destroy a viewer |
| `src/style.css` | The only stylesheet |
| `site/` | The site: a playground in two languages, and the documentation from the two READMEs |
| `tests/` | The core, the browser, the size, and a new project that installs the package |

## Checks

`docker compose up` shows the site at http://localhost:4177. This runs everything:

```sh
docker compose run --rm dev sh -ec 'npm ci && npx playwright install --with-deps chromium && npm test && npm run consumer'
```

`SHOTS=1` makes the browser tests take the pictures of the README again.

## Rules

- No runtime dependencies. `tests/size.ts` has the size limits.
- A change in the core works the same in React, Vue and plain JavaScript. A new option also goes in the dependencies of `src/react.ts` and the props of `src/vue.ts`.
- `"use client"` stays the first line of `src/react.ts`, and it exports only with `export type *` or by name. A plain `export *` breaks the webpack build of Next.js.
- Text from the application is always plain text, never HTML.
- Write each change of the guide in `README.md` and `README.fa.md`, with the same headings in the same order. A new heading needs its address in `site/markdown.ts`.
- The site is published from `public/flow/` of [spirket.github.io](https://github.com/spirket/spirket.github.io). After a change, run `npm run site` and copy `site-dist/` there.
- Don't publish, tag, or change a version without the maintainer.
