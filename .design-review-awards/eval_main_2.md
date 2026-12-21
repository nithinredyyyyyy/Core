# Evaluation — Attempt 2

## Overall Verdict: NEEDS REVISION

## Overall Assessment

The second pass addresses the major consistency concerns: both tournament detail implementations now use the poster-inspired award grid, the story palette is red/cream/charcoal, and the modal has an aspect-ratio preview wrapper with mobile control stacking. The direction is much closer to the supplied posters, but the preview fit still depends on advanced CSS math syntax that is not reliably supported across browsers, and the compact mobile card rules can double-scale the poster. A small browser-compatibility pass is still needed before approval.

## Scores

| Criterion | Score | Status | Weight | Notes |
|-----------|-------|--------|--------|-------|
| Design Quality | 2/3 | PASS | HIGH | The red/cream/black treatment is coherent and the award grid now reads as a deliberate editorial section. |
| Originality | 2/3 | PASS | HIGH | The custom award badges, asymmetrical cards, local CORE mark, and poster framing show clear creative intent. |
| Craft | 1/3 | PASS | MEDIUM | The structure is improved, but the preview scale uses nested `min()`, division, and multiplication in `calc()` and lacks a simple fallback. The 720px rule also changes poster dimensions while the scale formula still assumes 1080px source dimensions. |
| Functionality | 1/3 | PASS | MEDIUM | Controls now stack on narrow screens and overflow is hidden, but unsupported scale math could leave the full-size poster clipped in some browsers. |

## What's Working Well

- Both `App.tsx` and the legacy tournament detail route now share the same awards heading, count, medal label, recipient/team line, and prize treatment.
- Story cards consistently use the supplied red CORE symbol and wordmark assets and replace the former green/blue accent system with red, cream, charcoal, and gold.
- The preview uses explicit 9:16 and 4:5 aspect-ratio wrappers instead of negative-margin positioning.
- The mobile modal stacks the stage and layout controls, makes the selector full width, and wraps the action buttons.
- Export rendering still waits for fonts and images and preserves the original 1080px output dimensions.

## Issues Found

### Issue 1: Preview scale should have a compatibility-safe fallback

- **What**: The preview uses declarations such as `transform: scale(calc(min(100vw - 380px, (100vh - 235px) * 0.5625) / 1080))`.
- **Where**: `src/components/StoryExport.css`, `.story-preview-backdrop.preview-story .story-card` and `.preview-post .story-card-4x5`.
- **Why it matters**: CSS multiplication and division inside nested `min()`/`calc()` expressions have uneven browser support. If the declaration is dropped, the 1080×1920 card is clipped by the overflow-hidden wrapper and the complete-poster requirement fails.
- **Suggested fix**: Use a simple supported expression based on wrapper width, e.g. `transform: scale(calc(100% / 1080))` where supported, or set the poster width/height directly through the wrapper and use `aspect-ratio`. Add a conservative fallback transform before the advanced declaration, or calculate the scale in React from measured wrapper dimensions.

### Issue 2: Mobile source dimensions and scale assumptions disagree

- **What**: At max-width 720px, `.story-card` is changed to 540×960, but the preview transform still divides by the original 1080 source width.
- **Where**: `src/components/StoryExport.css` mobile media block and preview scale rules.
- **Why it matters**: The card can render at half the intended size in the modal, leaving excess blank space or making text too small on phones. It also makes the fit behavior depend on which CSS rule wins rather than one clear geometry model.
- **Suggested fix**: Keep export card dimensions fixed at 1080×1920 / 1080×1350 for both preview and export, and only scale the wrapper. If a mobile-sized card is retained, use matching scale denominators (540 / 960) and test both layouts at 375px.

### Issue 3: Minor markup drift remains in the award heading

- **What**: The legacy heading includes an `Award` icon inside the h2 while the main App heading does not.
- **Where**: `src/App.tsx` and `src/features/tournaments/TournamentDetail.tsx` awards headings.
- **Why it matters**: The visual result is nearly consistent, but shared component markup would prevent route-specific spacing and icon alignment differences.
- **Suggested fix**: Extract a small shared `TournamentAwards` component or make the heading markup identical in both implementations.

## Priority Fixes for Next Attempt

1. Replace or guard the advanced CSS scale formulas with a compatibility-safe measured scale and verify 9:16 and 4:5 at 1440px, 768px, and 375px.
2. Remove the mobile poster dimension override or align its scale denominator with the overridden dimensions.
3. Consolidate the award section into one shared component so heading/icon spacing cannot diverge.

## Should the next attempt REFINE or PIVOT?

REFINE. The design direction and information hierarchy are working; the remaining work is responsive geometry and component consolidation.
