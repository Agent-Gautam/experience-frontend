# Claude Code Project Configuration

## Project Overview

This is a Next.js frontend application using React, TanStack Query, and a generated API client (orval).

## Component Playground

**Every new or modified component must be added to the playground before being used in production screens.**

The playground is split into three routes:

| Route                    | File                                     | Purpose                                                                        |
| ------------------------ | ---------------------------------------- | ------------------------------------------------------------------------------ |
| `/playground`            | `src/app/playground/page.tsx`            | Hub — links to primitives and custom sections                                  |
| `/playground/primitives` | `src/app/playground/primitives/page.tsx` | All base UI components (Button, Card, Input, Select, Label, DurationPicker, …) |
| `/playground/custom`     | `src/app/playground/custom/page.tsx`     | All feature/domain components (TaskCard, GoalInput, …)                         |

### Rules

- **Always use the Apple design system for frontend components**: every UI decision should follow the principles in `.agents/skills/apple-design/SKILL.md`.
- **UI primitives** (`src/components/ui/`) → add to `/playground/primitives`.
- **Feature components** (`src/modules/*/components/`) → add to `/playground/custom`.
- Use realistic mock/fixture data — never "Lorem ipsum" or `id: "test"`.
- Cover all meaningful prop variants: sizes, states, disabled, loading, error.
- The playground requires no authentication and no live API data.

### Workflow

1. Build the component.
2. Add a `<Section title="ComponentName">` block in the correct playground sub-page.
3. Visually verify all variants in the browser at the route above.
4. Only then wire the component into a real page/feature.

### Design note for custom components

Custom feature components should follow Apple-style design principles (fluid motion, translucent materials, spring physics, tight negative letter-spacing on headings). Reference `.agents/skills/apple-design/SKILL.md` for details.

## Theming

- Use the shared semantic Tailwind color utilities for all ordinary UI colors: `bg-background`, `text-foreground`, `bg-card`, `text-card-foreground`, `bg-primary`, `text-primary-foreground`, `bg-secondary`, `bg-muted`, `text-muted-foreground`, `border-border`, `bg-input`, `bg-popover`, `text-destructive`, and `ring-ring`.
- These utility names resolve to the active theme. Do not add `dark:` color overrides or hard-code white/black/gray surface and text colors to make a component adapt to light and dark modes.
- Define or adjust semantic color values only in `src/app/globals.css`, with both light and dark values under the same CSS variable names. Add a shared semantic token when a repeated UI meaning needs a color; keep status colors distinct and readable in both themes.
- Use the shared `ThemeToggle` and `next-themes` provider for theme selection. The initial mode follows system preference; explicit user choices persist.
- Test new and modified UI in both light and dark modes on the appropriate playground route. Include global/page canvases and nested preview surfaces in the check, not just the component itself.
- Follow `.agents/skills/apple-design/SKILL.md`: preserve contrast, immediate control feedback, restrained theme transitions, and reduced-motion/transparency preferences. Avoid stacking translucent materials when semantic opaque surfaces are clearer.
- Do not manually edit generated API files to add theme styling.

## Code Conventions

- Use `pnpm` (never `npm` or `yarn`).
- Path alias `@/` maps to `src/`.
- Generated API code lives under `src/modules/*/generated/` — never edit it manually.
- Components: `*.component.tsx` suffix for feature components, plain name for UI primitives.
- This project runs on Windows — use PowerShell-compatible commands.
