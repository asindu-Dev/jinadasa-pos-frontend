# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

React frontend for the Jinadasa Hotel point-of-sale system, used by cashiers and the owner on one counter computer without internet. The Spring Boot backend is a separate Git repository in `../jinadasa_pos/`.

Before implementing a feature, read `../jinadasa_pos/docs/spec.md` for behaviour (requirement codes such as ORD-7) and `../jinadasa_pos/docs/architecture.md` section 4 for frontend structure. Where they differ, `architecture.md` takes priority. The docs are in the backend repository, so they are missing if only this project was cloned.

**Current state (2026-12-29):** all features in the spec are implemented.

## Commands

```bash
npm run dev       # http://localhost:5173
npm run build
npm run lint
npm test                              # Vitest, once
npx vitest run src/lib/cart.test.js   # one test file
```

The app needs the backend on port 8080. See its README for the setup.

## Git workflow

- Never develop a feature directly on `development` or `main`. Create a branch from an up-to-date `development`, named `feat/<feature-name>` in lowercase with hyphens, such as `feat/order-checkout`.
- If a feature also changes the backend, use the same branch name in both repositories and commit in each separately.
- Make small commits, each with one complete change that builds. Do not mix unrelated changes.
- Write messages as `type: short description`, such as `feat: add discount dialog`. Types are `feat`, `fix`, `refactor`, `test`, `docs` and `chore`.
- Do not rewrite history that has been pushed.

## Stack rules

- JavaScript (`.jsx`), not TypeScript. shadcn/ui must have `"tsx": false` in `components.json`, and `@` points to `src`.
- Tailwind CSS 4 with shadcn/ui. Do not add Bootstrap; it conflicts with Tailwind.
- Formik with Yup for forms, React Router for pages, Axios for API calls.
- No separate state library. Use `AuthContext`, `CartContext` and the `useApi` hook.

## Structure rules

- `src/pages/` holds one folder per page area. Pages load data and arrange components.
- `src/components/` holds reusable components. Those in `ui/` (shadcn) and `common/` never call the API.
- Only files in `src/api/` use Axios, through the single instance in `axiosClient.js`.
- `ProtectedRoute` and `OwnerRoute` only improve navigation. The backend enforces the real permissions.

## UI and UX rules

Pages must look modern and be quick to use at a busy counter:

- Build with shadcn/ui components and the theme colours in `index.css`. Keep spacing, type sizes and corner radius consistent across pages.
- Give each page one clear main action. On the order screen, the total and Pay button are always visible.
- Use large touch targets, at least 44 px, on the order screen. Keep the number of taps per order low.
- Show skeletons while loading, a helpful message with an action when a list is empty, and a clear error with a retry button for failed loads.
- Confirm results with a toast. Ask for confirmation only for actions that are hard to undo, such as cancelling an order.
- Show form errors beside their fields, and disable the submit button while saving.
- Right-align money and quantities in tables. Show status with text as well as colour.
- Keep animations short and subtle, and respect the reduced-motion setting.
- Support keyboard use, visible focus, labelled inputs and readable contrast (WCAG AA).

## Behaviour rules

- **Login:** the 12-hour JWT is kept in `sessionStorage` and sent as `Authorization: Bearer`. Never insert raw HTML, because a malicious script could read the token.
- **401 responses** clear the token and open the login page, except when the login request itself failed. A wrong owner password during discount approval returns 422, so the cashier stays signed in.
- **Owner approval credentials** are sent once inside the order request and never stored.
- **Totals in the browser are estimates.** The bill always uses the totals returned by the server. Checkout sends the displayed total, and the server rejects the order if it differs.
- **Checkout creates one request key (UUID)** and reuses it when the user tries again. Never automatically retry requests that change data.
- **Low stock is a warning**, never a block on completing an order.
- **Costs and profit are owner-only.** The API does not send them to cashiers, so do not expect those fields on cashier screens.
- **Extras belong to an order line,** with a quantity per portion. The same dish with different extras is a separate line.
- **Bills** print with `window.print()` and print-only CSS for 80 mm paper. Reprints show "REPRINT", and cancelled orders show "CANCELLED".
- Show every currency amount as `Rs. 1,620.00`, including inputs, tables, reports and bills. Use the shared `MoneyText` component or `lib/format.js`. Never use `LKR`, `₨` or `$`.
- All text is in English.
- The order screen must work by touch and mouse from 1024 px wide.
- `VITE_API_BASE_URL` sets the API address: `http://localhost:8080/api` in development, `/api` in production, where the backend serves this app.
