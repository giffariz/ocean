<h1 align="center">OCEAN</h1>

<p align="center">
  <em>A Big Five personality test built on IPIP items.<br/>
  Forty or one hundred and forty statements, scored in your browser.</em>
</p>

<p align="center">
  <a href="https://ocean.giffariz.com"><img alt="Live" src="https://img.shields.io/badge/take_the_test-ocean.giffariz.com-E5B869?style=flat-square"></a>
  <img alt="Next.js 15.3" src="https://img.shields.io/badge/Next.js-15.3-000000?style=flat-square&logo=nextdotjs&logoColor=white">
  <img alt="React 19" src="https://img.shields.io/badge/React-19-087EA4?style=flat-square&logo=react&logoColor=white">
  <img alt="Tailwind CSS 4" src="https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white">
  <img alt="TypeScript 5" src="https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white">
</p>

<p align="center">
  <a href="https://ocean.giffariz.com"><img src="./docs/landing.webp" alt="OCEAN landing page" width="920"></a>
</p>

---

OCEAN asks you to rate how well a statement describes you, from 1 to 5, then turns those answers into five scores between 0 and 100. Nothing is sent anywhere: the scoring, the result page, and the shareable card are all produced on the device that runs the test.

The whole site is bilingual. Every string exists in Indonesian and English, and the language you pick follows you across the three routes.

## The five dimensions

<p align="center">
  <img src="./public/ocean/art/openness.webp" alt="Openness" width="148">
  <img src="./public/ocean/art/conscientiousness.webp" alt="Conscientiousness" width="148">
  <img src="./public/ocean/art/extraversion.webp" alt="Extraversion" width="148">
  <img src="./public/ocean/art/agreeableness.webp" alt="Agreeableness" width="148">
  <img src="./public/ocean/art/neuroticism.webp" alt="Neuroticism" width="148">
</p>

| Dimension | Archetype | Accent | Reads as |
| --- | --- | --- | --- |
| **Openness** | The Seeker | `#7C3AED` | imagination, curiosity, appetite for the unfamiliar |
| **Conscientiousness** | The Strategist | `#10B981` | order, follow through, plans that survive contact |
| **Extraversion** | The Performer | `#F59E0B` | energy, talk, comfort in a full room |
| **Agreeableness** | The Soother | `#0EA5E9` | warmth, patience, keeping the peace |
| **Neuroticism** | The Observer | `#F43F5E` | sensitivity, worry, noticing what others miss |

Each dimension carries its own illustration, palette and archetype card. Whichever one scores highest becomes the cover of the result.

## Two modes

| Mode | Label in the app | Statements | Per dimension |
| --- | --- | :-: | :-: |
| Quick | Quick session | 40 | 8 |
| Deep | Deep analysis | 140 | 28 |

Both modes draw from the same item pool and shuffle the order on every run, so two attempts never look the same. Sixty-seven of the 140 statements are reverse keyed and mixed in silently.

## How the score is calculated

Every answer sits on a 1 to 5 scale. Reverse keyed items are flipped before they are counted:

```ts
const raw = answers[idx];
if (typeof raw !== "number") return; // skipped, not counted as zero
totals[question.trait].push(question.reverse ? 6 - raw : raw);
```

The average for each dimension is then stretched onto a 0 to 100 scale:

```
score = (mean - 1) / 4 * 100
```

Unanswered statements are ignored instead of dragging the average down, so a half finished run still produces honest numbers for the items it saw.

## The result

The result page leads with your dominant dimension, its intensity, and how much of the whole profile it covers. Four sections follow: first impression, core strength, how the trait shows up day to day, and the habits that come with it.

<p align="center">
  <img src="./docs/result.webp" alt="Result page" width="600">
  <img src="./docs/result-card.webp" alt="Downloaded result card" width="232">
</p>

A **Download result card** button draws a 1080 x 1920 PNG on a canvas in the browser and saves it as `ocean-<dimension>.png`, ready to post without a screenshot.

## Privacy

Answers never leave the device. Everything is kept in `localStorage`:

| Key | Contents |
| --- | --- |
| `ocean_ipip_result_v1` | the scored result |
| `ocean_ipip_progress_v1` | answers in progress, so a reload does not lose the run |
| `ocean_ipip_mode_v1` | quick or deep |
| `ocean_lang` | `id` or `en` |

Clearing site data removes the saved result, which is why the result page offers the card download. Page views are counted with Vercel Analytics; the answers are not part of that.

## Getting started

Node 18.18 or newer.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

| Script | Does |
| --- | --- |
| `npm run dev` | Next dev server with Turbopack |
| `npm run build` | production build |
| `npm run start` | serve the production build |
| `npm run lint` | ESLint via `next lint` |
| `postbuild` | regenerates `sitemap.xml` with next-sitemap |

## Project structure

```
src/
  app/                    routes: /, /test, /results, plus a bilingual 404
  components/ocean/
    OceanApp.tsx          shell, language state, route transitions
    OceanHeader.tsx       header, logo mark, language toggle
    LandingView.tsx       hero, dimension roster, mode picker
    QuizView.tsx          question card, answer scale, auto advance
    QuizRoute.tsx         quiz state, progress, exit guard
    ResultView.tsx        dominant trait hero and trait sections
    StoryModal.tsx        1080x1920 canvas card and its preview
    RetakeDialog.tsx      confirm before discarding a saved result
    ocean-store.ts        localStorage hooks and storage events
  lib/
    questions.ts          140 statements, Indonesian and English
    ocean-data.ts         UI copy, trait metadata, palettes
  i18n/                   id.ts, en.ts
public/ocean/art/         five portraits and the hero scene
docs/                     screenshots used in this file
```

## Stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 15.3, App Router |
| UI | React 19, Tailwind CSS 4 |
| Motion | `motion` for the question transition and route changes |
| Icons | `lucide-react` |
| Language | TypeScript 5, strict |
| Hosting | Vercel, with `next-sitemap` for the sitemap |

## Details worth knowing

- **Motion is opt out.** `MotionConfig reducedMotion="user"` and a CSS media query turn off card transitions when the system asks for reduced motion.
- **The layout holds from 320 px.** No horizontal scroll at 320, 360, 390, or 1440, and the dimension roster becomes a swipeable deck on small screens.
- **The Next button stays hidden** until the current statement has an answer, so the scale cannot be skipped by accident.
- **Leaving mid test asks first.** Navigating home from `/test` with answers on screen opens a confirmation that discards the run only if you say so.
- **Copy lives in one place.** UI strings sit in `src/lib/ocean-data.ts` and `src/i18n/`, never inline in components.

## A note on the instrument

The statements follow the IPIP format: short, first person, rated on agreement. This is a self report tool for curiosity and conversation, not a clinical or diagnostic instrument.

---

<p align="center">
  <sub>Built by <a href="https://giffariz.com">Giffari Zakawaly</a> · <a href="https://ocean.giffariz.com">ocean.giffariz.com</a></sub>
</p>
