# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

This project uses **Bun** as the package manager.

```bash
bun dev          # Start development server
bun build        # Production build
bun start        # Start production server
bun lint         # Run ESLint (v9 flat config)
```

There is no test suite configured in this project.

## Architecture

**Next.js 16 App Router** — no `src/` prefix. The `app/` and `components/` directories sit at the project root.

### Directory layout

- `app/` — Next.js App Router pages and page-scoped components
  - Page-level components live under `app/components/` (e.g. `app/components/hero/`, `app/components/recent-posts/`). Each section follows a pattern of an `index.tsx` entry point with a nested `components/` folder for its sub-components.
- `components/` — Reusable components shared across the app
  - `components/ui/` — Atomic UI primitives (shadcn/ui, new-york style)
  - `components/global/` — Layout wrappers used across multiple sections (`SectionWrapper`, `SectionTitle`)
- `lib/` – Utilities such as `utils.ts` (`cn()` helper)
- `env/` — Zod-validated environment variables (`env/index.ts`). Import as `import { env } from "@/env"`.
- `public/` — Static assets

### Path aliases

`@/` maps to the project root. For example, `@/lib/utils` resolves to `lib/utils.ts`.`

### Async data fetching

Async data may use `React.use()` with the `AsyncBoundary` wrapper (`components/shared/async-boundary.tsx`), which combines `Suspense` and `ErrorBoundary`. Async server components can also be rendered beneath it.

**The rule:** `use()` must be called inside a component that is rendered _as a child_ of `<AsyncBoundary>`, never above it. Both `Suspense` and `ErrorBoundary` only catch signals thrown by their descendants. Calling `use()` in the same component that renders `<AsyncBoundary>` means the suspension/error propagates past the boundary and crashes the page.

The correct pattern:

1. The parent creates the promise (without awaiting) and passes it as a prop.
2. A child component receives the promise, calls `use()` on it, and renders the result.
3. That child is rendered inside `<AsyncBoundary>`.

```tsx
// Parent — creates the promise, does NOT call use()
export default function Page() {
  return (
    <AsyncBoundary loadingFallback={<Loading />} errorFallback={<Error />}>
      <Child dataPromise={fetchData()} />
    </AsyncBoundary>
  );
}

// Child — calls use() on the promise, rendered inside the boundary
function Child({ dataPromise }) {
  const data = use(dataPromise);
  return <div>{data.title}</div>;
}
```

The recent-posts section renders an async `PostList` inside `AsyncBoundary`.

### Blog / CMS integration

The homepage fetches the Medium RSS feed server-side with hourly revalidation. `PostCards` parses it in the browser and links the three newest posts directly to Medium. The blog and legacy post routes redirect to the Medium profile.

### Styling

- **Tailwind CSS v4** — theme is defined via `@theme inline` in `app/style/globals.css`. All semantic color tokens (primary, muted, card, etc.) are CSS custom properties wired into Tailwind through `@theme inline`.
- **shadcn/ui** configured in `components.json` (new-york style, RSC-enabled, lucide icons). To add new shadcn components: `bunx shadcn add <component>`.
- Fonts: Space Grotesk (sans) and Space Mono (mono), loaded via `next/font/google` in the root layout.
- Primary brand color: `#ee5e2f`

### Key environment variables

Defined in `.env` and validated at startup by `env/index.ts`:

| Variable               | Purpose                                                 |
| ---------------------- | ------------------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL` | Canonical site URL (defaults to `https://silvestre.sh`) |
