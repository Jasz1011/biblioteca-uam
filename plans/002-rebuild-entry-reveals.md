# 002 — Reconstruir las entradas de contenido

- **Status**: DONE
- **Commit**: unversioned workspace (no `.git` directory)
- **Severity**: MEDIUM
- **Category**: Entrance choreography
- **Estimated scope**: 2 files, small

## Problem

Every reveal currently uses the same 18 px vertical slide, 450 ms duration, and timing curve. Repeating it throughout a page makes the animation visible as an effect instead of guiding reading order.

```tsx
// apps/web/components/reveal.tsx:10 — current
<motion.div
  initial={{ opacity: 0, y: 18 }}
  whileInView={{ opacity: 1, y: 0 }}
  viewport={{ once: true, margin: "-48px" }}
  transition={{ duration: 0.45, delay, ease: [0.2, 0.8, 0.2, 1] }}
>
```

The shorthand `y` also hides the actual transform value, making GPU-safe intent less explicit.

## Target

Use one restrained section entrance and optional stagger only for tightly related items:

```tsx
/* target */
initial={reduced ? false : { opacity: 0, transform: "translate3d(0, 12px, 0)" }}
whileInView={{ opacity: 1, transform: "translate3d(0, 0, 0)" }}
viewport={{ once: true, amount: 0.2 }}
transition={{ duration: 0.48, delay, ease: [0.23, 1, 0.32, 1] }}
```

For reduced motion, render the same wrapper at full opacity with no positional transform and no delayed reveal. Keep stagger increments at 50 ms, with a maximum added delay of 150 ms.

## Repo conventions to follow

- Client-only animation wrappers live in `apps/web/components`; keep `Reveal` there.
- `apps/web/components/reveal.tsx:3` already imports `useReducedMotion` from `motion/react`; retain that accessibility mechanism.

## Steps

1. In `apps/web/components/reveal.tsx`, replace `y` shorthand with explicit `translate3d`, apply the approved 480 ms entrance and `--ease-out` curve values, and cap the accepted `delay` at 0.15 seconds.
2. Preserve the wrapper element for reduced-motion users so the rendered tree does not change based on the media query; disable only transform and delay.
3. In page composition, apply `Reveal` to section-level groups and no more than four closely related children; do not wrap every heading, paragraph, and icon independently.

## Boundaries

- Do NOT animate text character-by-character.
- Do NOT use spring physics, blur, scale, rotation, or parallax.
- Do NOT add a second animation library.
- If `Reveal` no longer uses `motion/react`, STOP and report instead of improvising.

## Verification

- **Mechanical**: run `pnpm lint && pnpm typecheck && pnpm test`; all commands must exit 0.
- **Feel check**: run the homepage, scroll from top to footer, and confirm:
  - Sections appear in reading order without making the user wait.
  - Rapid scrolling never replays an already viewed section.
  - Related items finish within 630 ms including stagger.
  - In DevTools at 10% playback, elements travel exactly 12 px and do not blur or resize.
  - Toggle `prefers-reduced-motion` and confirm content is immediately present with no positional movement.
- **Done when**: reveals are section-scoped, replay only once, use explicit transforms, and honor reduced motion without changing the DOM structure.
