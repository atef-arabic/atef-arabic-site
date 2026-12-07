# Question bank terms
- Add term tabs and optional topic filtering for the six requested kinds of مشتقات (within five topic categories).
- Reclassify specific existing prep grammar questions without deleting content. Untouched content remains available in all questions.
- Seed curated forms, weights and contextual examples across grades, then verify DB, practice, permissions, and build.

Completed: schema synced; 300 seeded, 3 existing tagged term 1, 21 tagged term 2. Browser exercised filters across all prep grades and feedback on mobile viewport.

## Primary term 1
Add nine topic filters and original grade-six practice (requested list, duplicate hamza-on-alif consolidated); preserve other grades, terms and prep topics. Seed without modifying existing questions.

Completed: 387 seeded across nine topics; rerun added 0. Mobile browser verified all nine filters, question labels, feedback, and no layout overflow. Bank total 823, prep practice and term-two count unaffected. Typecheck, lint, build, and admin 401 checks passed.

## Fourth primary and 2027 third prep, term one
- Fourth primary: 136 original questions across nine requested grammar and spelling lessons.
- Third prep: use attached contents as lesson list; ground comprehension topics in external summaries, use original exercises, retain previous grammar questions and add separate filters for time/place.
- Completed: 136 grade-four questions and 115 third-prep questions verified in the DB; 26 third-prep topics used by new questions, with prior combined time/place practice retained. Browser validated both grade filters and representative exercises with feedback at mobile width. Typecheck, lint, build, and admin authorization checks passed.

## Course access
- Preserve public catalog and question bank; lock course lessons, course exams and managed course media on the server.
- Existing login + per-account student code; separate per-course WhatsApp/payment review flow, admin queue, transactional email when configured.
- Verify both account paths, denied access, private media and preview stability. No payment collection on site.
- Completed in preview: WhatsApp footer and per-course WhatsApp link, manual request/approval, all-courses redemption, server-side lesson/exam gates, 33 existing media objects verified private, question bank recovery and Vite live reload disabled.
- Verified in Chromium with temporary accounts (removed afterward): anonymous and student restrictions, duplicate prevention, dashboard approval, one-course isolation, signed PDF access, code validation, and recovery after refresh. Build and lint passed.
- Email: server integration and admin retry built; test used a mocked provider only. Awaiting provider credentials and notification recipient before sending live mail.

## Manual subscription terms
- Add monthly/yearly per course, optional EGP prices, WhatsApp after recorded request, focused admin email link, expiry enforced on the server and manual renewal. Preserve existing approvals and the student pass. Verify auth, expiry, and preview; no domain/payment-provider changes.
- Completed: additive schema synced, Arabic monthly/annual request flow and editable prices, approval-time term expiry, course-only access, WhatsApp reference, and admin-only email link. Browser verified month/annual approval, renewal, rejection, course/exam/media restrictions, fallback pricing, and case-sensitive student pass. Build/lint and anonymous 401 checks passed. Email verified with a mock only; live delivery remains unconfigured.

## Home, terms and reliability
- Compact stage cards, subscription info with separate parent/student paths, and an admin-managed public sample video isolated from paid media.
- Keep IDs and existing access; add lesson term with existing material in term 1. Change favicon using supplied portrait. Diagnose Ask 402 with a no-cost set of curated replies. Preserve route on auth recheck and reduce initial JS/animation.
- Verified in Chromium at 320px: favicon (64×64), three equal square stage links on one row, public video section before subscription, both payment methods and distinct audience links. Term selection persists after reload for all three prep courses; all 29 existing PDFs and 4 videos remain in term 1.
- Verified sign-in returns to the full path/query/hash, focus/online did not navigate from Ask or clear its draft, and non-admin stays on the requested URL with a permission notice. Six curated replies matched; one went through real authenticated streaming and rendered in-browser. Prior 402 confirmed; no paid request or top-up made.
- Verified real public MP4 upload, anonymous ranged fetch and browser playback. Admin save controls and playback placement tested with a mocked settings response to leave the live homepage setting unchanged. Rejected attempts to save a private/missing key or upload the wrong format; authorization checks gave 401 anonymously and 403 as student. Test object and users cleaned up.
- Build/lint passed. Initial JS on home dropped from ~362 KB gzip to ~252 KB gzip, excluding CSS; Ask bundle loads only on demand. Existing paid/manual and case-sensitive code flows passed regression, including PDF and exam gates, expirations, and approval/rejection.

## Third prep practice booklets
- Add the two supplied first-term model exams as original, private PDFs in the existing exam lists. Keep timed exams unchanged; gate booklets using third-prep course access and verify source bytes after upload.
- Completed: exam IDs 5 and 6, published in app data and visible under the prep exams filter and third-prep course term one. Original file hashes matched when retrieved via the signed student links. Anonymous storage returns 403, exam API returns 401 without login and 403 without access; approved student code opens both. Verified normal interactive exam still opens, and admin entries, build and lint pass.

## Third prep interactive model exams
- Reuse exam IDs 5–6. Transcribe source questions, passages and answer keys. Keep original PDF after submission for printing; don't expose keys before taking the exam. Cover writing, handwriting and source anomalies without false grades. Verify both models, access and normal exam regression.
- Completed: 26 + 24 questions imported into existing IDs 5–6, with 12 + 11 auto-graded, and no exposed answer keys in take/list. Model 2 Q1 has a clearly labeled supplemental prompt (source heading only); Q13 preserves source options and key in review but is excluded from grading because the key contradicts the passage. Model 1 Q25–26 are paper handwriting with self-review. Exact PDF copies available after submission. Seed verified idempotent. Chromium verified mobile flows for both models, auth, term placement, scoring, written persistence/history, PDF hashes, attempt ownership, admin controls and timed exam #4. Build and lint passed.

## Third prep interactive model exams 3–4
- Imported both supplied PDFs as new course-2 term-one exams (#7 and #8), with 27 questions each, 12 auto-graded each, no timer, and no changes to existing exams. Composition, written answers, handwriting completion, and dictation use post-submit review. Model 3 has no source dictation transcript, so it asks for a teacher-/parent-selected passage and provides the source rubric; Model 4 uses the source transcript in review and directs the reader to their own copy for dictation.
- Verified repeat import does not duplicate or overwrite, anonymous object requests return 403, signed student downloads match original file hashes, and the take response contains neither keys nor PDF links. Chromium mobile test verified both term-one cards, 12/12 source-key scoring, saved written/dictation responses, handwriting completion and review, history, course access, attempt ownership, and existing exam counts. Build and lint passed.

## Third prep interactive model exam 6
- One attachment, containing one complete sixth model. Imported as course-2 term-one exam #9 under the exact requested title. All 27 questions, with 12 automatically graded; PDF and review appear after submission. Supplied clearly labeled post-submit composition example/rubric (the source starts its answer key at Q3). No edits to other models.
- Verified on Chromium mobile: both listings and term filter, 12/12 scoring from the PDF key, written/dictation persistence, handwriting review, exact signed PDF bytes, private storage and auth gates, unchanged existing exams. Repeat import, lint, and build passed.

## Third prep interactive model exam 5 and ordering
- Imported the source booklet as course-2 term-one exam #10: 27 questions, 12 automatically scored against the source key, no timer. Includes the supplied passages, answer key and writing/handwriting criteria. Q6 keeps the supplied key and distinguishes the goals stated directly in the passage. Original PDF is private and shown only after submission.
- Both student lists use one title-aware ordering rule scoped to third prep, accepting Arabic ordinals and Arabic/Persian/Western numerals. Verified actual 1–6 order in both rendered lists and endpoints, a synthetic seventh after sixth, and term-two exclusion. No existing exam rows or attempts were edited by the import. The prior #4 regression fixture was not present in the live DB when queried; no restoration was attempted.
- Verified on mobile Chromium: source-key 12/12, writing/dictation persistence, handwriting review, private signed PDF matching uploaded bytes, 401/403 access, attempt ownership, and all earlier practice models still open. Idempotent import, unit test, lint, and build passed.
