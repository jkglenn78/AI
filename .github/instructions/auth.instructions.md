---
description: Authentication conventions for this app — all auth is handled exclusively by Clerk.
applyTo: "app/**/*.{ts,tsx},components/**/*.{ts,tsx},lib/**/*.ts,db/**/*.ts,proxy.ts"
---

# Authentication Guidelines (Clerk)

All authentication and authorization in this app MUST be handled by **Clerk** (`@clerk/nextjs`). Do **not** implement auth any other way: no NextAuth/Auth.js, Better Auth, Lucia, custom JWT/session/cookie handling, hand-rolled login/password logic, or other auth providers or libraries.

## Required: use the Clerk Next.js patterns skill

Any time Clerk-related code is generated or changed, read and follow [.agents/skills/clerk-nextjs-patterns/SKILL.md](../../.agents/skills/clerk-nextjs-patterns/SKILL.md) and the relevant reference before writing code:

| Task | Reference |
| --- | --- |
| Server vs client auth (`auth()` vs hooks) | `.agents/skills/clerk-nextjs-patterns/references/server-vs-client.md` |
| Protecting routes/pages | `.agents/skills/clerk-nextjs-patterns/references/middleware-strategies.md` |
| Server Actions | `.agents/skills/clerk-nextjs-patterns/references/server-actions.md` |
| API / Route Handlers (401 vs 403) | `.agents/skills/clerk-nextjs-patterns/references/api-routes.md` |
| Caching user-scoped data | `.agents/skills/clerk-nextjs-patterns/references/caching-auth.md` |

Also check `node_modules/next/dist/docs/` as required by `AGENTS.md`, since this Next.js version has breaking changes.

## Project setup

- SDK: `@clerk/nextjs` v7. Check `package.json` before using any API.
- Clerk runs in [proxy.ts](../../proxy.ts) (Next.js 16 replacement for `middleware.ts`) via `clerkMiddleware()`. Keep it **bare** — do not add `createRouteMatcher` (deprecated in v7) or route-protection logic there.
- Env vars: `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY` in `.env`. Never hardcode or commit keys, and never expose `CLERK_SECRET_KEY` to client code.

## Rules

1. **Protect in each resource.** Call `await auth.protect()` in every protected page, Route Handler, and Server Action. Never rely on the proxy alone.
2. **Server-side auth:** use `await auth()` (from `@clerk/nextjs/server`) in Server Components, Route Handlers, and Server Actions. Use `currentUser()` only when full user data is needed.
3. **Client-side:** use Clerk hooks (`useAuth`, `useUser`) and components only in `"use client"` files, for UI purposes only. Never trust client state for authorization.
4. **Use Clerk UI components** for auth UI: `SignInButton`, `SignUpButton`, `UserButton`, `SignedIn`, `SignedOut`, etc. Do not build custom sign-in/sign-up forms. Keep `<ClerkProvider>` in the root layout ([app/layout.tsx](../../app/layout.tsx)).
5. **Identify users by Clerk `userId`.** Store it as the owner column on user-owned rows (e.g. links) and always scope database queries and mutations by `userId` from `auth()` — never from request bodies, params, or search params.
6. **Return correct statuses in API routes:** `401` when unauthenticated, `403` when authenticated but not permitted.
7. **Server Actions** must verify auth and ownership inside the action itself before mutating data.
8. **Caching:** never cache user-specific data in a shared cache without scoping the key by `userId` (see `caching-auth.md`).
9. **No custom auth state:** no auth cookies, localStorage tokens, or own users/passwords/sessions tables. Clerk is the single source of truth for identity.
10. UI for auth components must still follow [ui.instructions.md](./ui.instructions.md) (shadcn/ui composition, e.g. `render` prop with Base UI).
