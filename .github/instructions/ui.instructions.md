---
description: UI conventions for this app — all UI is built with shadcn/ui components.
applyTo: "app/**/*.tsx,components/**/*.tsx,app/**/*.css"
---

# UI Guidelines (shadcn/ui)

All UI in this app MUST be built with shadcn/ui components. Do **not** create custom components unless absolutely necessary.

For up-to-date usage details, follow the shadcn skill at [.agents/skills/shadcn/SKILL.md](../../.agents/skills/shadcn/SKILL.md) and its rule files in `.agents/skills/shadcn/rules/`. Read them before writing or changing UI.

## Project setup (see `components.json`)

- Style `base-nova`, primitive library **Base UI** (`@base-ui/react`) — not Radix.
- React Server Components enabled; add `"use client"` only to files using state, effects, event handlers, or browser APIs.
- Tailwind CSS v4; global CSS is `app/globals.css` (edit it, never create another).
- Icons: `lucide-react` only.
- Aliases: components `@/components`, ui `@/components/ui`, utils `@/lib/utils`, hooks `@/hooks`.
- Re-check with `npx shadcn@latest info` if unsure about the current config or installed components.

## Rules

1. **Use shadcn components first.** Before writing any markup, check `components/ui/` for an installed component, then run `npx shadcn@latest search` / `npx shadcn@latest docs <component>` and fetch the docs before using it.
2. **Add components with the CLI**: `npx shadcn@latest add <component>`. Never hand-write or copy shadcn component source. Do not use `--overwrite` without explicit user approval. Don't re-add components that already exist.
3. **No custom components** in `components/` outside `components/ui/` unless no combination of shadcn components can do the job. Compose shadcn components in the page/feature instead. If a custom component is truly required, state why in your response and keep it a thin composition of shadcn components.
4. **Don't edit generated `components/ui/*` files** except for intentional theming/variant changes.
5. After adding a component, read the generated file and confirm imports (`@/lib/utils`) and composition are correct.

## Composition & styling

- Use semantic tokens (`bg-primary`, `text-muted-foreground`, `bg-background`); never raw colors (`bg-blue-500`) or manual `dark:` color overrides.
- Prefer built-in variants/sizes (`variant="outline"`, `size="sm"`) over custom styles.
- `className` is for layout only; don't override component colors or typography.
- Use `flex` + `gap-*` instead of `space-x-*` / `space-y-*`; use `size-*` when width equals height; use `truncate`; use `cn()` for conditional classes.
- No manual `z-index` on overlays (Dialog, Sheet, Popover, etc.).
- Use the right component instead of custom markup: `Card` (full `CardHeader`/`CardTitle`/`CardDescription`/`CardContent`/`CardFooter`), `Alert`, `Empty`, `Separator`, `Skeleton`, `Badge`, `Spinner`, `Table`, `Avatar` (always with `AvatarFallback`), `Tabs` (`TabsTrigger` inside `TabsList`).
- Items go inside their group (`SelectItem` in `SelectGroup`, `DropdownMenuItem` in `DropdownMenuGroup`, `CommandItem` in `CommandGroup`).
- `Dialog`, `Sheet`, `Drawer`, `AlertDialog` always need a title (`className="sr-only"` if hidden).
- Button has no loading prop: compose `Spinner` + `data-icon` + `disabled`.
- Toasts: use the `toast` component for Base UI projects (not `sonner`).

## Forms

- Layout with `FieldGroup` + `Field` + `FieldLabel` (+ `FieldDescription`/`FieldError`); never `div` with `space-y-*` / `grid gap-*`.
- Validation: `data-invalid` on `Field`, `aria-invalid` on the control.
- Group related checkboxes/radios with `FieldSet` + `FieldLegend`.
- Buttons/addons inside inputs use `InputGroup` + `InputGroupAddon` with `InputGroupInput` / `InputGroupTextarea`.
- 2–7 option sets use `ToggleGroup`, not looped `Button`s.

## Icons

- Import from `lucide-react`, passed as component references.
- Icons inside `Button` use `data-icon="inline-start"` / `"inline-end"`.
- No sizing classes (`size-4`, `w-4 h-4`) on icons inside shadcn components.

## Base UI specifics (not Radix)

- Custom triggers use `render`, not `asChild`: `<DialogTrigger render={<Button />}>Open</DialogTrigger>`.
- When `render` yields a non-button element, add `nativeButton={false}`: `<Button render={<a href="/x" />} nativeButton={false}>`. For links in Next.js, render `next/link`'s `Link`.
- See `.agents/skills/shadcn/rules/base-vs-radix.md` for `Select`, `ToggleGroup`, `Slider`, and `Accordion` API differences.
