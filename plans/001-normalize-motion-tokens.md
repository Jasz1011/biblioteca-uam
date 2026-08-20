# 001 — Normalizar los tokens de movimiento

- **Status**: DONE
- **Commit**: unversioned workspace (no `.git` directory)
- **Severity**: HIGH
- **Category**: Consistency and timing
- **Estimated scope**: 2 files, small

## Problem

The shared stylesheet exposes only one 180 ms timing and a non-standard easing, so entrances, controls, and spatial transitions cannot communicate different intent consistently.

```css
/* packages/ui/src/styles.css:18 — current */
--uam-duration: 180ms;
--uam-ease: cubic-bezier(0.2, 0.8, 0.2, 1);
```

Several interactions also omit the easing token and therefore fall back to browser `ease`.

```css
/* packages/ui/src/styles.css:339 — current */
transition:
  border-color var(--uam-duration),
  box-shadow var(--uam-duration),
  transform var(--uam-duration);
```

## Target

Define motion by purpose and apply the same vocabulary everywhere:

```css
/* target */
--motion-instant: 120ms;
--motion-fast: 160ms;
--motion-base: 220ms;
--motion-slow: 480ms;
--ease-out: cubic-bezier(0.23, 1, 0.32, 1);
--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1);
--ease-drawer: cubic-bezier(0.32, 0.72, 0, 1);
```

Controls use 120–160 ms, state changes use 220 ms, and only marketing entrances may use 480 ms. Every CSS transition names its properties and easing.

## Repo conventions to follow

- Shared visual tokens live in `packages/ui/src/styles.css:1` under `:root`.
- Components consume shared tokens instead of declaring local curves; imitate `packages/ui/src/styles.css:40`, which already lists transition properties explicitly.

## Steps

1. In `packages/ui/src/styles.css`, replace `--uam-duration` and `--uam-ease` with the seven purpose-based tokens above.
2. Update button, link, card, navigation, skip-link, and focus transitions in `packages/ui/src/styles.css` and `apps/web/app/globals.css` to use the appropriate duration and one of the three approved curves.
3. Confirm there is no `transition: all`, unnamed default easing, or duration longer than 480 ms.

## Boundaries

- Do NOT change component markup in this plan.
- Do NOT add a motion dependency.
- Do NOT animate layout properties such as width, height, margin, inset, or padding.
- If the token block has moved since this plan was written, STOP and report instead of improvising.

## Verification

- **Mechanical**: run `pnpm lint && pnpm typecheck && pnpm build`; all commands must exit 0.
- **Feel check**: run the site and confirm:
  - Buttons react immediately and settle without overshoot.
  - Card and navigation state changes feel related, but slower than a button press.
  - In DevTools, set playback to 10% and confirm each transition uses only transform, opacity, color, border-color, background-color, or box-shadow.
  - Toggle `prefers-reduced-motion` and confirm movement is dropped but color and opacity feedback remains.
- **Done when**: all motion values resolve through the purpose-based tokens and no CSS transition uses an implicit curve.
