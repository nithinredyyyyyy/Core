# Evaluation — Attempt 1

## Overall Verdict: NEEDS REVISION

## Overall Assessment

The awards direction is moving toward a stronger editorial esports treatment: red rule, cream gradient cards, dark medal badges, and uppercase metadata create a recognizable CORE visual language. The poster export also has a clear no-scroll intent and uses the new local CORE assets. It is not ready to ship yet because the preview sizing relies on hard-coded negative margins and the mobile control layout can overflow while the modal itself clips all overflow.

## Scores

| Criterion | Score | Status | Weight | Notes |
|-----------|-------|--------|--------|-------|
| Design Quality | 2/3 | PASS | HIGH | Awards have a coherent cream/black/red editorial direction and fit the supplied poster references, though the story cards still retain prominent green/blue legacy accents that weaken the new red brand system. |
| Originality | 2/3 | PASS | HIGH | The medal badges, asymmetric award-card radius, red section rule, and poster mark placement are deliberate custom choices. |
| Craft | 1/3 | PASS | MEDIUM | Desktop sizing may work, but the preview uses fixed `margin:-480px -270px` / `-337px -270px` compensation around a CSS transform. This is brittle across viewport sizes and can clip or mis-center the poster. The duplicate legacy awards markup is not fully aligned with the redesigned heading/medal treatment. |
| Functionality | 1/3 | PASS | MEDIUM | Export waits for images/fonts and removes preview scroll, but at narrow widths `.story-control-row` keeps a 140px label plus a 320px select and the modal uses `overflow:hidden`; controls can be clipped with no way to reach them. |

## What's Working Well

- The award grid is data-driven and keeps award, recipient/team, and prize fields distinct.
- The new local CORE symbol and wordmark assets are used in both poster formats, avoiding external image dependencies.
- Export preparation now waits for fonts and poster images before rendering and surfaces an export error instead of silently failing.
- The poster preview wrapper has `overflow:hidden` and a bounded modal, which directly addresses the original request for no internal scrolling.

## Issues Found

### Issue 1: Preview fit is implemented with hard-coded negative margins

- **What**: `.story-preview-card-container > .story-card` and `.story-card-4x5` use `transform: scale(min(...))` plus fixed negative margins.
- **Where**: `src/components/StoryExport.css`, preview-card rules around lines 639–640.
- **Why it matters**: The scale is viewport-dependent but the margins are not. A 1440px desktop, 768px tablet, and 375px mobile can produce different transformed bounds, causing clipping, excessive empty space, or a poster shifted off center. This undermines the “complete poster fit” requirement.
- **Suggested fix**: Use a wrapper with an explicit aspect ratio and `width: min(...)`, then set the poster width to 100% and height auto (or use a CSS custom-property scale with a measured wrapper). Avoid negative margins entirely.

### Issue 2: Mobile modal controls can be clipped

- **What**: `.story-control-label` has `min-width: 140px`; `.story-control-select` has `max-width: 320px`; `.story-modal-body` and preview wrappers all hide overflow.
- **Where**: `src/components/StoryExport.css`, `.story-control-row`, `.story-control-label`, `.story-control-select`, and `.story-modal-body`.
- **Why it matters**: On a 375px viewport, the control row’s minimum widths exceed the modal’s usable width. Since overflow is hidden to suppress poster scrolling, the stage selector or layout buttons can become partially inaccessible.
- **Suggested fix**: At <= 600px, stack controls vertically, set labels to `min-width: 0`, set selects to width: 100%, and keep the footer buttons wrapped into a two-row layout.

### Issue 3: Brand language is only partially updated

- **What**: The poster footer/header uses the new red CORE assets, but the story cards retain green/blue gradients, green shadows, and blue active controls.
- **Where**: `StandingsStoryCard.tsx`, `StandingsStoryCard4x5.tsx`, and `StoryExport.css`.
- **Why it matters**: The supplied references establish a black/cream/red identity. Mixed green/blue UI accents read as an older design system and reduce brand coherence.
- **Suggested fix**: Replace the story card’s green/blue accent tokens with red, cream, charcoal, and gold equivalents; preserve blue only where it represents a data status that is semantically necessary.

### Issue 4: Duplicate awards implementations drift

- **What**: The active `App.tsx` award block uses the new `award-section-heading` and `award-medal` treatment, while `src/features/tournaments/TournamentDetail.tsx` still renders the older `award-icon` heading structure.
- **Where**: Both tournament detail implementations.
- **Why it matters**: Different routes can show visibly different awards designs, violating the request to redesign awards across all tournament pages.
- **Suggested fix**: Extract one shared `TournamentAwards` component or apply the same heading and badge markup to the legacy implementation.

## Priority Fixes for Next Attempt

1. Replace negative-margin poster scaling with an aspect-ratio wrapper that mathematically fits 9:16 and 4:5 cards in the available preview area.
2. Add a <=600px modal layout: stacked controls, full-width select, and wrapped footer buttons.
3. Share the redesigned awards markup across both tournament detail implementations and normalize the story card accent palette to the new red CORE brand.

## Should the next attempt REFINE or PIVOT?

REFINE. The visual direction is sound and custom; the next pass should focus on responsive geometry, shared component consistency, and fully applying the new brand palette.
