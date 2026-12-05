---
description: Data fetching conventions for this app — server components only, via helper functions in /data that wrap Drizzle queries.
applyTo: "app/**/*.{ts,tsx},components/**/*.{ts,tsx},data/**/*.ts,lib/**/*.ts"
---

# Data Fetching Guidelines

All data fetching in this app MUST be done in **Server Components** and in no other way.

## Rules

1. **Server Components only.** Fetch data by calling data helper functions from `async` Server Components. Do **not** fetch data from Client Components (`"use client"`), `useEffect`, SWR/React Query, client-side `fetch`, or Route Handlers (`app/api/**`) created for the purpose of loading data.
2. **Helpers live in `/data`.** Every database read goes through a helper function in the top-level `data/` directory (e.g. `data/links.ts`), imported via the `@/data/...` alias.
3. **Helpers wrap Drizzle.** Each helper is a thin, typed wrapper around a Drizzle ORM query using `db` from `@/db` and the tables from `@/db/schema`.
4. **No direct DB access in components.** Server Components must NOT import `db`, `drizzle-orm`, or `@/db/schema`, and must NOT write raw SQL. They only call helpers from `/data`.
5. **Helpers are called from Server Components only.** Never import a `/data` helper into a Client Component. Pass the fetched results to Client Components as props.

## Helper conventions

- One file per domain/entity (e.g. `data/links.ts`); export named `async` functions with explicit return types inferred from Drizzle or declared via `typeof table.$inferSelect`.
- Keep helpers focused on queries: no JSX, no request/response handling.
- Scope user-specific data by the authenticated Clerk user: the Server Component gets the user id via `auth()` (see [auth.instructions.md](./auth.instructions.md)) and passes it as an argument to the helper. Never return another user's data.
- Do not use `"use client"` in `/data` files. Optionally add `import "server-only";` at the top to enforce this at build time.

## Example

```ts
// data/users.ts
import { db } from "@/db";
import { usersTable } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function getUserByEmail(email: string) {
  const [user] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.email, email))
    .limit(1);
  return user ?? null;
}
```

```tsx
// app/page.tsx — Server Component
import { getUserByEmail } from "@/data/users";

export default async function Page() {
  const user = await getUserByEmail("jane@example.com");
  return <div>{user?.name}</div>;
}
```

## Don't

- ❌ `import { db } from "@/db"` inside anything under `app/` or `components/`.
- ❌ `db.execute(sql\`...\`)` or any raw SQL outside `/data` helpers.
- ❌ Calling `/data` helpers from `"use client"` files, API routes, or `useEffect`.
