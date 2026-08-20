# 004 — Dar continuidad espacial al menú móvil

- **Status**: DONE
- **Commit**: unversioned workspace (no `.git` directory)
- **Severity**: LOW
- **Category**: Spatial transitions
- **Estimated scope**: 2 files, medium

## Problem

The mobile navigation is conditionally inserted and removed with no transition. The abrupt page jump gives no spatial relationship between the menu button and the opened panel.

```tsx
// apps/web/components/site-header.tsx:68 — current
{open && (
  <nav className="mobile-menu" aria-label="Navegación principal móvil">
```

## Target

Keep a stable overlay/panel shell and animate only opacity and transform with a short drawer curve:

```css
/* target */
.mobile-menu {
  opacity: 0;
  transform: translate3d(0, -8px, 0);
  pointer-events: none;
  transition:
    opacity 220ms cubic-bezier(0.32, 0.72, 0, 1),
    transform 220ms cubic-bezier(0.32, 0.72, 0, 1);
}
.mobile-menu[data-open="true"] {
  opacity: 1;
  transform: translate3d(0, 0, 0);
  pointer-events: auto;
}
```

The panel closes on link selection and Escape, restores focus to the trigger, and prevents hidden links from receiving focus. Under reduced motion, it changes opacity in 120 ms with no transform.

## Repo conventions to follow

- Mobile navigation state lives in `apps/web/components/site-header.tsx:18`.
- Site-specific menu styling remains in `apps/web/app/globals.css`; use the shared motion tokens from `packages/ui/src/styles.css:1`.

## Steps

1. In `site-header.tsx`, add a stable wrapper with `data-open`, connect the trigger and panel using `aria-controls`, and handle Escape plus focus restoration.
2. Ensure the closed panel is `inert`/not focusable and hidden from assistive technology after its closing transition; use a motion component only if CSS cannot preserve exit state safely.
3. In `globals.css`, add the exact 220 ms opacity/translate transition and reduced-motion override above.
4. Keep background scrolling usable unless the menu becomes a full viewport modal; if it does, implement deliberate focus trapping and scroll locking together.

## Boundaries

- Do NOT animate height, top, padding, or grid rows.
- Do NOT exceed 220 ms.
- Do NOT stagger individual menu links.
- Do NOT alter desktop navigation.
- If the menu becomes a native dialog, STOP and update this plan before implementation.

## Verification

- **Mechanical**: run `pnpm lint && pnpm typecheck && pnpm test && pnpm test:e2e`; all commands must exit 0.
- **Feel check**: at a 390 px viewport, open and close the menu repeatedly and confirm:
  - The panel appears connected to the trigger without pushing page content mid-transition.
  - Escape closes it and focus returns to the menu button.
  - Closed menu links cannot be reached with Tab.
  - At 10% playback there is no height or layout animation.
  - With `prefers-reduced-motion`, the menu uses opacity only and remains understandable.
- **Done when**: the mobile menu has a fast, accessible spatial transition and no hidden interactive descendants.
