---
description: Data mutation conventions for this app — server actions only, with typed + Zod-validated arguments, delegating to helper functions in /data that wrap Drizzle queries.
applyTo: "app/**/*.{ts,tsx},components/**/*.{ts,tsx},data/**/*.ts,lib/**/*.ts"
---

# Data Mutation Guidelines

All data mutations (insert, update, delete) in this app MUST be done via **Server Actions** and in no other way. For reads, see [data-fetching.instructions.md](./data-fetching.instructions.md).

## Rules

1. **Server Actions only.** Mutate data exclusively through functions in a `"use server"` file. Do **not** mutate from Route Handlers (`app/api/**`), Server Components, Client Components, or `/data` helpers called directly from the UI.
2. **Called from Client Components.** Server Actions are invoked from Client Components (`"use client"`) — e.g. in event handlers, `useTransition`, or `useActionState`. Pass the data to the action as typed arguments.
3. **Strict argument types.** Action parameters MUST have explicit, specific TypeScript types (e.g. `{ url: string; slug: string }`). Do **NOT** use `FormData` (or `unknown`/`any`) as a parameter type.
4. **Validate with Zod.** Every value passed to a Server Action MUST be validated with a [Zod](https://zod.dev) schema inside the action before it is used. Define the schema next to the action, derive the argument type with `z.infer<typeof schema>`, and use `safeParse` (never trust the TypeScript type alone, since clients can send anything).
5. **Authenticate and authorize.** Get the user id via Clerk's `auth()` inside the action (see [auth.instructions.md](./auth.instructions.md)); reject unauthenticated calls and never accept a user id from the client. Only mutate rows owned by that user.
6. **Helpers live in `/data`.** Server Actions must NOT touch the database directly. They call mutation helper functions in the top-level `data/` directory (e.g. `data/links.ts`), imported via the `@/data/...` alias.
7. **Helpers wrap Drizzle.** Each helper is a thin, typed wrapper around a Drizzle ORM query using `db` from `@/db` and tables from `@/db/schema`.
8. **No direct DB access or raw SQL in actions.** Server Actions (and everything outside `/data`) must NOT import `db`, `drizzle-orm`, or `@/db/schema`, and must NEVER run raw SQL.

## File conventions

- Colocate actions in an `actions.ts` file beside the route/feature that uses them (e.g. `app/dashboard/actions.ts`) with `"use server";` at the top.
- Export named `async` functions only. Return a serializable result such as `{ success: true, data }` or `{ success: false, error }` rather than throwing for validation failures.
- After a successful mutation, refresh affected data with `revalidatePath`/`revalidateTag` from `next/cache`.
- Mutation helpers in `/data` are focused on queries: no JSX, no request handling, no `"use client"`. Optionally add `import "server-only";`.

## Example

```ts
// data/links.ts
import { db } from "@/db";
import { linksTable } from "@/db/schema";

export async function insertLink(values: typeof linksTable.$inferInsert) {
  const [link] = await db.insert(linksTable).values(values).returning();
  return link;
}
```

```ts
// app/dashboard/actions.ts
"use server";

import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { insertLink } from "@/data/links";

const createLinkSchema = z.object({
  url: z.url(),
  slug: z.string().min(3).max(32),
});

type CreateLinkInput = z.infer<typeof createLinkSchema>;

export async function createLink(input: CreateLinkInput) {
  const { userId } = await auth();
  if (!userId) return { success: false, error: "Unauthorized" } as const;

  const parsed = createLinkSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.message } as const;
  }

  const link = await insertLink({ ...parsed.data, userId });
  revalidatePath("/dashboard");
  return { success: true, data: link } as const;
}
```

```tsx
// app/dashboard/create-link-form.tsx
"use client";

import { useTransition } from "react";
import { createLink } from "./actions";

export function CreateLinkButton() {
  const [pending, startTransition] = useTransition();
  return (
    <button
      disabled={pending}
      onClick={() =>
        startTransition(async () => {
          await createLink({ url: "https://example.com", slug: "example" });
        })
      }
    >
      Create
    </button>
  );
}
```

## Don't

- ❌ Server Action parameters typed as `FormData`, `any`, or `unknown`.
- ❌ Using action arguments without Zod validation.
- ❌ `import { db } from "@/db"` or `drizzle-orm` in an action file or anywhere outside `/data`.
- ❌ `db.execute(sql\`...\`)` or any raw SQL in actions.
- ❌ Mutating data from API routes, Server Components, or `useEffect`.
- ❌ Trusting a `userId` supplied by the client.
