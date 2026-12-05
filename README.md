# HomeBase

**Home, sweet, organized home.**

HomeBase helps homeowners keep track of their properties and home maintenance in one place, so they always know what has been done and what is due next.

## The Problem and Our Solution

Homeowners juggle many recurring chores: cleaning gutters, changing air filters, servicing the water heater. These tasks are easy to forget until something breaks, and receipts and notes end up scattered. HomeBase gives every home its own maintenance list, highlights what is overdue first, and keeps a history of completed work with notes and actual costs.

**Intended users:** homeowners, and people who look after more than one home (for example, a family home and a rental).

**Main user flow:** sign up, add a property, add maintenance tasks with due dates and estimated costs, check the Dashboard to see what is overdue or coming up, mark tasks as done with notes and the actual cost, then review the property's Completion History.

## Team Members

- Sina McBraun (team leader most weeks)
- Samuel Awe
- Tucker Little (left the course in Week 03; the instructor confirmed the project scope stayed the same for a team of two)

## Features

- **Accounts:** sign up, sign in, sign out, and a header that shows who is signed in
- **Protected data:** every API route checks who is signed in, and users can only see and change their own properties, tasks, and history
- **Dashboard (home page):** overdue tasks first, then upcoming tasks, across all of the user's properties; each task links to its details
- **Properties:** add, list, edit, and delete (with a clear warning before deleting)
- **Maintenance Tasks:** add, list, edit, mark as done, put back on the to-do list, and delete; overdue and due-soon tasks are color coded
- **Completion History:** each finished task is saved with its notes and actual cost; records can be edited or deleted
- **Usability:** password show/hide button, US dollar (USD) cost fields, loading, empty, and error messages, and a responsive layout for phones and desktops

## Tech Stack

- Next.js 16 (App Router) with TypeScript
- Tailwind CSS v4
- PostgreSQL on Neon (`pg` connection pool)
- Better Auth for sign-in (switch to Auth.js v5 in progress; see Known Issues)
- Vercel hosting
- ESLint and Prettier

## Design System

- **Palette:** navy brand (blue-950 to blue-800), amber action buttons (amber-400 with gray-900 text), red-800 for overdue and delete, sky-to-cream page background
- **Type scale:** hero text-4xl/5xl, page title text-3xl, section heading text-2xl, body text-base/lg, details text-sm
- **Accessibility:** colors chosen to pass WCAG AA and AAA contrast; visible keyboard focus outlines; labels on every form field; buttons at least 44px tall
- **Shared components (`components/`):** SiteHeader, SiteFooter, PageHeading, Card, EmptyState, TaskList, PasswordInput, MoneyInput, HouseIllustration

## Getting Started (Local Setup)

1. Clone the repository and install dependencies:

   ~~~bash
   git clone https://github.com/SMcBraun/homebase.git
   cd homebase
   npm install
   ~~~

2. Create a PostgreSQL database (we use Neon). In the Neon SQL Editor, run `database/schema.sql`, then the files in `database/migrations` in order.

3. Create a `.env.local` file in the project folder with these settings (ask the team for the values; never commit this file):

   ~~~
   DATABASE_URL=your-postgres-connection-string
   BETTER_AUTH_SECRET=a-long-random-secret
   BETTER_AUTH_URL=http://localhost:3000
   ~~~

4. Optional: check the database connection with `npx tsx scripts/test-db.ts`.

5. Start the development server and open http://localhost:3000:

   ~~~bash
   npm run dev
   ~~~

   **Mac tip:** if the database connection times out, start with `NODE_OPTIONS=--dns-result-order=ipv4first npm run dev`.

## Deployment (Vercel)

- The GitHub repository is connected to a Vercel project.
- Every pull request gets its own **preview** deployment; merging into `main` updates **production**.
- In Vercel, go to **Settings > Environment Variables** and add `DATABASE_URL`, `BETTER_AUTH_SECRET`, and `BETTER_AUTH_URL` (set to the site's own address) for **Production, Preview, and Development**, then redeploy.

## API Routes

All routes return JSON. Every route except the auth route requires a signed-in user and returns **401** if no one is signed in, **400** for invalid input, and **404** if the item does not exist or belongs to another user.

| Method | Route | What it does |
|---|---|---|
| GET, POST | `/api/auth/[...all]` | Sign-up, sign-in, sign-out, and session (handled by the auth library) |
| GET | `/api/dashboard?today=YYYY-MM-DD` | The user's pending tasks from all properties, split into `overdue` and `upcoming` using the browser's date |
| GET | `/api/properties` | List the user's properties (A to Z) |
| POST | `/api/properties` | Add a property: `name`, `location`, optional `notes` |
| GET | `/api/properties/[propertyId]` | One property |
| PATCH | `/api/properties/[propertyId]` | Update a property |
| DELETE | `/api/properties/[propertyId]` | Delete a property and its tasks |
| GET | `/api/properties/[propertyId]/tasks` | List the property's tasks (soonest due first) |
| POST | `/api/properties/[propertyId]/tasks` | Add a task: `title`, `dueDate` (YYYY-MM-DD), optional `category`, `description`, `estimatedCost` |
| PATCH | `/api/properties/[propertyId]/tasks/[taskId]` | Edit a task, or set `status` to `completed` (with optional `completionNotes` and `actualCost`, which creates a history record) or back to `pending` |
| DELETE | `/api/properties/[propertyId]/tasks/[taskId]` | Delete a task |
| GET | `/api/properties/[propertyId]/history` | List the property's completion records |
| PATCH | `/api/properties/[propertyId]/history/[recordId]` | Edit a completion record's notes or actual cost |
| DELETE | `/api/properties/[propertyId]/history/[recordId]` | Delete a completion record |

**Data flow example (client > route handler > database):** the Dashboard's `DashboardTasks` client component calls `GET /api/dashboard`, the route handler checks the session and queries PostgreSQL, and the page shows the results.

## Team Workflow

- The `main` branch is protected. No direct pushes.
- Create a feature branch for each task using `feature/task-name` (for example, `feature/user-auth`).
- Open a pull request to merge into `main`. At least one teammate must review and approve it.

## Code Quality

- Keep TypeScript strict mode enabled and do not use the explicit `any` type.
- Use Next.js App Router conventions, with Server Components by default and
  Client Components only where browser interaction requires them.
- Prefer Tailwind utility classes; use custom CSS only when utilities are not
  an appropriate fit.
- Use PascalCase for React components, camelCase for hooks and functions, and
  lowercase kebab-case for route segments. Follow framework conventions where
  they require a different filename.
- Run `npm run lint`, `npx tsc --noEmit`, and `npx prettier --check <changed files>`
  before requesting review.

## Testing

There is no automated test runner yet. Before each pull request we run `npm run lint` and `npx tsc --noEmit`, then test by hand: sign up, sign in, add a property, add a task, check the Dashboard, mark the task as done, check Completion History, edit and delete, and sign out.

## Known Issues and Opportunities

- **Sign-in library:** HomeBase currently uses Better Auth. The course requires Auth.js v5 or Clerk, so we are switching to Auth.js v5.
- **Recurring schedules** (issue #7) are planned but not built yet (for example, "change the air filter every 3 months").
- **Automated tests:** add a test runner and tests for the API routes.
- **History change log:** completion records can be edited, so a future version could keep a log of each change for a clear audit trail.
- **Open Graph image:** link previews do not have an image yet.
- **Dependencies:** `npm audit` reports 2 package warnings to review in a future update.
- **Profile settings:** users cannot yet change their name or password inside the app.
