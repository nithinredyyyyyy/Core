# Player Profile Page Redesign

Objective: Redesign the existing player profile route in the CORE Esports app so it feels complete, memorable, and consistent with current CORE branding. Use the existing data and route, preserving truthful data states and all existing profile information.

Audience: BGMI/PUBG Mobile esports fans checking a player's identity, current team, KIE position, career metrics, tournament performance, results, awards, and registered lineups.

Aesthetic direction: A refined esports editorial profile. Use CORE's warm white/off-white canvas, dark ink typography, restrained crimson accents, subtle warm gradients, and crisp card borders. Avoid generic dashboard grids and avoid adding fake data. The player identity header should have a strong visual focal point with the player portrait, country/role labels, current team, and one clear team-profile action. Make the page feel as carefully branded as a tournament poster while keeping stats readable and compact.

Content structure: Back link; one identity hero (avoid repeating the player name in two separate headings); supporting identity metadata and current team; KIE ranking cards when present; career hitboard stats and splits when present; tournament stats; achievements/results; awards; team history and registered lineups when the record has them. Preserve existing empty-data explanations. Tables may scroll inside clearly marked horizontal table containers on small screens; the page itself must not overflow horizontally.

Typography: Use the existing app font tokens and strong serif/sans contrast already used on CORE pages. Keep long names and team labels wrapping cleanly.

Responsive behavior: Desktop should use a deliberate hero with a balanced two-column or asymmetric composition and meaningful section widths. Mobile should stack the identity block, keep the primary details visible, use two-column stat tiles where readable, and avoid nested overflows.

Output path: Modify `src/features/player/PlayerProfilePage.tsx` and `src/styles/profiles.css` only unless a small import is necessary. Use the existing React components and data. Do not change data values or create new assets.

Image needs: Reuse `PlayerAvatar` and, if useful, an existing team logo component. No generated or remote assets.
