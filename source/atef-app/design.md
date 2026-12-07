# عاطف — Design

Arabic-language learning platform for the teacher "عاطف" (all stages). Web first, Expo mobile next. RTL everywhere.
Direction: editorial, high-contrast black/white inspired by a data-portfolio reference — black hero with a drifting
network of nodes and lines (some nodes carry Arabic letters), a B&W portrait, then white pages with big bold
headlines, two-column magazine layout, and a single crimson accent used like the reference's red heat-grid.

## Colors
| Token | Value | Use |
|---|---|---|
| ink | #0B0B0B | hero/footer bg, primary text, primary buttons |
| paper | #FFFFFF | page bg |
| bone | #F4F2EE | quiet surfaces, table stripes |
| line | #E4E1DB | hairlines (1px) |
| muted | #6B6B6B | secondary text |
| crimson | #B3121F | accent: CTAs on dark, scores, active states |
| crimson-deep | #7A0C14 | hover |
| heat-1..4 | #FBE9E5 #F2B8AC #E0644F #B3121F | progress grids, score cells |
Success uses ink + check, wrong answers use crimson. No other hues.

## Typography
- Wordmark: **Aref Ruqaa** (calligraphic) — only for "عاطف".
- Display: **Alexandria** 700/800 — headlines, big numbers, tight leading (1.15).
- Body: **IBM Plex Sans Arabic** 400/500/600, line-height 1.8.
Numbers display in Arabic-Indic via toLocaleString("ar-EG").

## Shape & layout
- Square corners (radius 0) everywhere; 1px ink or line borders; no drop shadows.
- Max width 1200px; asymmetric 5/7 column splits; section headers as large sentence + small label.
- Grid-of-squares motif (heat cells) for progress and stats.
- Motion: one staggered reveal on page load (motion/react), network canvas drift in hero/footer. Respect reduced motion.

## Pages (web, `packages/web/src/web/pages/`)
- `/` home — dark hero (network + portrait), stages, latest lessons, how-it-works, CTA
- `/sign-in` — Google + email/password tabs
- `/courses` — stage tabs + branch filters; `/courses/:id` lesson list; `/lessons/:id` video + PDF + exam
- `/exams` list; `/exams/:id` timed exam → instant result + review; `/attempts/:id` past review
- `/bank` question-bank practice
- `/me` student dashboard (scores, heat grid, branches)
- `/ask` AI assistant "اسأل عاطف"
- `/admin/*` dashboard: overview, courses (+lessons with video/PDF upload), exams (+questions), bank, students

## Flows
1. Student signs in → picks stage → opens course → watches video, downloads PDF, marks done → takes exam → sees score & corrections.
2. Admin (first user to sign in becomes admin) → creates course → adds lessons with uploads → builds exam from bank or new questions.

## Mobile (later)
Same tokens in `packages/mobile/constants/theme.ts`, same API & auth.

Bank: keep the existing square-corner ink/red visual system and Kufi typography. Use a three-way term selector (all / first / second) above practice filters, and show matching counts and term/topic badges.
Primary term 1 reuses the bank's topic selector and badges. Topic choices are scoped to the selected stage, grade and branch; show the number of matching questions in each option.

Home update: three square stage links in one row on mobile and desktop; payment guidance and preview use the same border, ink, bone and crimson tokens. Use a square portrait crop for the favicon; keep the rest of the identity.

- Show printable exam booklets in the existing exams list and first-term course exam list, with a PDF label instead of a timer, question count, or auto-marking promise. Keep the current Arabic layout and course access rules.
- Interactive models retain the existing exam layout; display shared passages in bone panels at the start of each set, section labels with the crimson accent, and accessible text responses. Separate automatically scored choices from model-answer and handwriting review; original booklets appear after submission.

Home stats and rename: display all four live totals as compact, equal square tiles in a single RTL row, including narrow phones; cap the row width on desktop. Use the existing Kufi fonts and bone/ink palette. Adopt «منصة العاطف» in the wordmark, hero, footer, page titles and sharing metadata; leave the teacher and assistant names intact.

Wordmark sizing: slightly enlarge the header and homepage title; size the hero against its column so the full Arabic name stays on one line.
