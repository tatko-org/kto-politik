# Kto je kto v politike

Slovak-language, source-based catalog of active Slovak political parties and documented public figures. Built with npm, TypeScript, SvelteKit, Tailwind CSS and daisyUI. The site does not use a database, analytics, or an AI API.

## Run locally

Requires Node.js 22.12+ and npm.

```sh
npm ci
npm run dev
npm run check
npm test
npm run build
npm run preview
```

Deploy the generated `build/` directory to a static host that serves `index.html` from directory URLs. By default, the site is served at the root of its host. To deploy under a subpath (for example, GitHub Pages at `https://username.github.io/kto-politik/`), set `BASE_PATH` when building:

```sh
BASE_PATH=/kto-politik npm run build
```

Use a leading slash and no trailing slash. Omit `BASE_PATH` for a custom domain or root-level site. This is a build-time setting; deploy the contents of `build/` as usual, not a nested `build/kto-politik/` directory. When previewing a subpath build, use the same setting (`BASE_PATH=/kto-politik npm run preview`) and open `/kto-politik/`. For GitHub Pages, publish with the Pages Actions artifact workflow (or add a `.nojekyll` file if publishing from a branch) so the `_app/` directory is served.

No API key is needed. Corrections open a [new GitHub issue](https://github.com/tatko-org/kto-politik/issues/new) with the correction template prefilled by default. To override this destination, copy `.env.example` to `.env`, set `VITE_CORRECTIONS_URL` to a public HTTPS or `mailto:` URL, and rebuild.

## GitHub Pages deployment

The workflow in [`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml) checks types, runs tests, builds the static site, and deploys it on every push to `main`. It can also be started manually from the **Actions** tab.

1. In `tatko-org/kto-politik`, open **Settings → Pages** and select **GitHub Actions** as the build and deployment source.
2. Push the workflow to `main` (or run **Deploy to GitHub Pages** manually after enabling Pages).
3. Once the workflow succeeds, visit **https://tatko-org.github.io/kto-politik/**.

The build reads the base path from GitHub Pages configuration, so assets and links work under `/kto-politik`. Optionally set the repository Actions variable `VITE_CORRECTIONS_URL` to override the default GitHub Issues destination; no secrets are required.

## Coverage and updates

- The initial snapshot in [`src/lib/data/catalog.json`](src/lib/data/catalog.json) was checked on **8 December 2026**. It covers the 53 entries returned by the Ministry of Interior registry’s **Aktívne** filter across three pages, plus sourced roles from the Slovak government list, the European Parliament’s list for Slovakia, and documented party chairs in the registry. Some parties have no documented person in the catalog.
- The 2023 election results represent mandates originally allocated to electoral lists, **not** the current composition of the National Council. The joint electoral list’s mandates are shown as coalition mandates, not assigned to a partner. Exhaustive party membership and a roster of current regional or municipal officeholders are out of scope.
- Review and refresh the snapshot against the sources in the public `/metodika/` page. For the registry, select **Hľadať podľa stavu → Aktívne**, review every results page, and use each official record for details. Keep party IDs and existing profile slugs stable on name changes. Do not copy addresses or private contact information from registry records.
- Cite the source and record its actual check date for each role or relationship. Use `from`/`until` only when supported at day precision. Keep membership, leadership, electoral candidacy, national-party attribution by the EP, and parliamentary group separate. Do not infer independence from a missing party link or from being non-attached in parliament.
- Run `npm run validate:data` after editing and review the diff before publishing. The production build validates references, duplicate slugs, citation fields, and dates before generating every profile page. It does not retrieve or automatically verify the underlying claims.

## Election candidates and sitting MPs

Party pages also show searchable, paginated candidate lists for **NR SR 2023 and EP 2024**, including unsuccessful and withdrawn entries. Exact ballot labels and explicitly reviewed historical labels / joint lists are associated with registry IDs in [`src/lib/party-candidates.ts`](src/lib/party-candidates.ts). Joint lists are shown in full for their mapped partners, never as individual-party membership. Candidates on another party’s list are not reassigned based on assumed affiliation. Local nominations are not yet mapped to party pages; use the election directory for those. Review these associations when updating ballot data or registry names. A missing association is not evidence that a party never fielded candidates.

- `/volby/` searches candidate entries by election, name, nomination and, where applicable, race and area. The snapshot contains **2,722** NR SR 2023 entries, **308** EP 2024 entries, **2,528** VÚC 2026 entries and **46,744** municipal 2026 entries. These are counts of candidacies, not distinct people. They include unsuccessful candidates and known withdrawals, including all 15 registered candidates from EP list 7, which the Ministry marked as withdrawn. Regional and municipal listings are registration records without election outcomes.
- `/parlament/` lists **150** active members from the source snapshot checked on **8 December 2026**, with official profile links. The roster and club labels come from the independent [ParlamentSR.sk](https://parlamentsr.sk/poslanci) directory. The official roster could not be retrieved directly. A cross-check against the older [9th-term list revision](https://sk.wikipedia.org/w/index.php?oldid=8398819) matched 149 names and IDs; the newer source shows Milan Garaj where the older list shows Tomáš Taraba. Treat the independent roster as a dated snapshot, not an official live feed.
- To regenerate, prepare a local input directory outside the repo with the two national results spreadsheets as `NR23-results.xlsx` and `EP24-results.xlsx`, the ballot PDFs under `nr-pdfs/` and `ep-pdfs/` with their original filenames, the four 2026 workbooks with their original filenames, and the separately reviewed public ParliamentSR roster export as `public-mps.json`. Source locations and workbook names are in [`src/lib/elections.ts`](src/lib/elections.ts). Run `npm run import:elections -- <input-directory> <YYYY-MM-DD>`; inspect differences and verify roster changes against published sources before deploying. Only the displayed election and public roster fields are retained in the output, not raw files, candidate ages or personal contact details.
- The production build validates data references and summaries. Candidate data is fetched only for the selected election; the municipal dataset is about 2 MB uncompressed, so enable HTTP compression on the static host.

People rows open an on-site detail page. The people directory includes the current National Council roster. Explicit links in [`src/lib/data/person-links.json`](src/lib/data/person-links.json) connect known roster IDs and national election ballot positions (`source index:ballot number`) to catalog profiles, so sourced roles and candidacies appear together. Review these links on snapshot updates; do not infer identity from a name alone. Other candidacies use a single static detail route that loads the selected election snapshot in the browser, rather than prerendering a page for every ballot entry.

People rows and detail pages offer Google search with a best-effort `pws=0` parameter and a copyable query for use in a manually opened private window. A link cannot enable incognito or reliably disable personalization. The AI prompt is copied locally; it requests a source-based summary but cannot guarantee the chatbot’s accuracy or neutrality.
