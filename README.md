# Scentesia

Show it your aesthetic, it tells you what you smell like.

> **Status: paused.** The project is not under active development and its hosted database is offline, so the app does not run as is. To try it, set up your own database from `scripts/create-table.sql` and load a fragrance dataset of your own (see Running it).

Scentesia takes a set of images, a mood board, a Pinterest board, an Instagram grid, and reads the visual language back as fragrance: the accords, notes and families that match the world in the pictures. It answers a question the fragrance industry mostly dodges: how is someone who cannot name a single note supposed to find a scent they love?

## Where it came from

Scentesia started as an entry to a student innovation competition on fragrance discovery, and was later developed further with a partner. The idea rests on one observation. Most people can describe their taste fluently in images and not at all in the vocabulary the category insists on. Perfume retail asks you to say "chypre" when you would rather point at a photograph.

## How it works

**Vision to accords.** Images go to a vision model (Llama 4 Scout via Groq) behind a structured prompt that extracts palette, texture, setting, objects and mood, rather than asking for a fragrance directly. Ask a vision model to name a perfume and it returns a hallucinated bestseller. Ask it to describe a room, then map that description onto accords, and you get something you can defend.

**Accords to perfumes.** The extracted vibe is scored against the catalogue on note and accord overlap. Notes count for 65 percent of the score and accords for 35, with the most relevant accords weighted highest. A small rating term then lets a well-reviewed match edge out an obscure one with a marginally better raw score. No brand or company gets any weighting. Scores are capped, so the interface never claims more than a hundred percent agreement.

**Layering.** Beyond the ranked matches, the engine proposes pairs that work together, with copy explaining the effect and how to wear it, drawn from rotating templates so two users never get identical prose.

## Input paths

Four ways in, each with its own extraction problem:

- **Image grid.** Your own images, loaded from `public/curated` or from a bucket you configure. No images ship with the repository.
- **Pinterest.** Board import through a dual strategy: public RSS parsing with API pagination as a fallback, because the API returns 403 from some server addresses.
- **Instagram.** Server-rendered HTML fetched with a Googlebot user agent to reach real CDN URLs, with carousel posts parsed out of the embedded JSON payload.
- **TikTok.** Pages are fully client-rendered and ship a roughly one-kilobyte shell with no meta tags, so the oEmbed endpoint is the only reliable server-side source. The thumbnail then goes through the same vision pipeline as everything else.

## Stack

Next.js 16 with the App Router, TypeScript, Tailwind CSS v4, Turbopack. Supabase for the catalogue, Groq for inference, Vercel for hosting. Interface built on shadcn/ui with a custom WebGL background: a slow-warping organic shader that speeds up while analysis is running.

## Running it

```bash
npm install
npm run dev
```

Create `.env.local` with your own values:

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
GROQ_API_KEY=
GEMINI_API_KEY=
NEXT_PUBLIC_ASSET_BASE_URL=
NEXT_PUBLIC_CURATED_COUNT=
```

Create the table with `scripts/create-table.sql`, then load a fragrance dataset with `node scripts/import-perfumes.mjs <path-to-dataset.csv>`. The perfume catalogue is not part of this repository.

### Assets

The image grid and the tutorial clips are not distributed here. Either point `NEXT_PUBLIC_ASSET_BASE_URL` at a bucket holding them and set `NEXT_PUBLIC_CURATED_COUNT`, or drop your own into `public/curated` and `public/tutorials` and leave the base URL unset. With neither, the image grid is empty and the other three input paths work normally.

## Design notes

`docs/plans/` holds the design documents written before the Pinterest and Instagram imports. They are in the repository because the reasoning is more interesting than the diffs.

## Licence

MIT for the source, see `LICENSE`. No perfume catalogue or imagery is included.
