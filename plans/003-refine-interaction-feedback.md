# 003 — Afinar la respuesta de controles y tarjetas

- **Status**: DONE
- **Commit**: unversioned workspace (no `.git` directory)
- **Severity**: MEDIUM
- **Category**: Interaction feedback
- **Estimated scope**: 2 files, medium

## Problem

Buttons currently lift on hover but have no pressed state, while cards translate on every hover-capable emulation including coarse pointers. This makes feedback incomplete for mouse users and potentially sticky on touch devices.

```css
/* packages/ui/src/styles.css:45 — current */
.ui-button:hover,
.ui-link--button:hover {
  transform: translateY(-1px);
}
```

```css
/* packages/ui/src/styles.css:344 — current */
.ui-card:hover {
  border-color: var(--uam-cyan);
  box-shadow: var(--uam-shadow);
  transform: translateY(-3px);
}
```

The main navigation underline also responds only to hover and focus, not to the current route.

```css
/* apps/web/app/globals.css:122 — current */
.desktop-nav a:hover::after,
.desktop-nav a:focus-visible::after {
  transform: scaleX(1);
}
```

## Target

Provide three coherent states: current, hover/focus, and press.

```css
/* target */
@media (hover: hover) and (pointer: fine) {
  .ui-button:hover,
  .ui-link--button:hover {
    transform: translate3d(0, -1px, 0);
  }
  .ui-card:hover {
    transform: translate3d(0, -3px, 0);
  }
}

.ui-button:active,
.ui-link--button:active {
  transform: scale(0.97);
  transition-duration: 160ms;
}

.desktop-nav a[aria-current="page"]::after {
  transform: scaleX(1);
}
```

Icons are decorative inside labeled controls and must be `aria-hidden="true"`. Focus-visible styling must remain at least 3 px and high contrast.

## Repo conventions to follow

- Shared control styling belongs in `packages/ui/src/styles.css`.
- Site-specific navigation styling belongs in `apps/web/app/globals.css`.
- The existing header maps navigation centrally in `apps/web/components/site-header.tsx:8`; active-route semantics should be computed there.

## Steps

1. Gate non-essential hover translations behind `@media (hover: hover) and (pointer: fine)`.
2. Add a 160 ms `scale(0.97)` pressed state to buttons and button-like links; retain color feedback when reduced motion is enabled.
3. Add `aria-current="page"` to the active desktop and mobile navigation links, and keep the underline visible for that route.
4. Add `aria-hidden="true"` to icons contained in controls that already have an accessible name.

## Boundaries

- Do NOT remove focus rings.
- Do NOT make text, labels, or icons move independently inside a control.
- Do NOT add hover-only information.
- Do NOT change link destinations or authentication behavior.
- If navigation is no longer rendered by `SiteHeader`, STOP and report instead of improvising.

## Verification

- **Mechanical**: run `pnpm lint && pnpm typecheck && pnpm test`; all commands must exit 0.
- **Feel check**: test mouse, keyboard, and touch emulation and confirm:
  - Mouse hover produces one subtle lift; press compresses immediately and returns cleanly.
  - Keyboard focus never depends on hover and the active route remains identifiable.
  - Touch emulation does not leave cards translated after a tap.
  - In DevTools at 10% playback, control content moves as one unit with no internal lag.
  - Toggle `prefers-reduced-motion` and confirm color, border, and underline feedback remains while translations are removed.
- **Done when**: feedback is input-aware, active routes are persistent, and all labeled icon controls have correct accessible semantics.
