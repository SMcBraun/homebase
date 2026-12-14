# HomeBase

**Home, sweet, organized home.**

HomeBase helps homeowners keep track of their properties and home maintenance in one place, so they always know what has been done and what is due next.

## The Problem and Our Solution

Homeowners juggle many recurring chores: cleaning gutters, changing air filters, servicing the water heater. These tasks are easy to forget until something breaks, and receipts and notes end up scattered. HomeBase gives every home its own maintenance list, highlights what is overdue first, and keeps a history of completed work with notes and actual costs.

**Intended users:** Homeowners and people who look after more than one home, such as a family home and a rental property.

**Main user flow:** Sign up, add a property, add maintenance tasks with due dates and estimated costs, check the Dashboard to see what is overdue or coming up, mark tasks as done with notes and actual costs, then review the property's Completion History.

## Team Members

- Sina McBraun (team leader most weeks)
- Samuel Awe
- Tucker Little (left the course in Week 03; the instructor confirmed the project scope stayed the same for a team of two)

## Features

- **Accounts:** Sign up, sign in, and sign out using Auth.js v5.
- **Protected data:** API routes check the authenticated user's session. Users can only see and manage their own properties, tasks, and completion history.
- **Dashboard (home page):** Overdue tasks first, followed by upcoming tasks across the user's properties. Each task links to its details.
- **Properties:** Add, list, edit, and delete properties, with a confirmation before deletion.
- **Maintenance Tasks:** Add, list, edit, mark as completed, return to the pending list, and delete tasks. Overdue and due-soon tasks are color coded.
- **Completion History:** Completed tasks are saved with notes and actual costs. History records can be edited or deleted.
- **Usability:** Password show/hide button, US dollar (USD) cost fields, loading, empty, and error messages, and a responsive layout for phones and desktops.

## Tech Stack

- Next.js 16 with App Router and TypeScript
- React 19
- Tailwind CSS v4
- PostgreSQL on Neon using the `pg` connection pool
- Auth.js v5 (NextAuth.js) for authentication and session management
- Vercel for hosting
- ESLint and Prettier

**Password compatibility note:** The `better-auth` package remains in `package.json` only for its password utilities. These utilities verify password hashes from existing accounts and hash passwords for new registrations using a compatible format. Auth.js v5 handles authentication, credentials sign-in, and session management.

## Design System

- **Palette:** Navy brand (blue-950 to blue-800), amber action buttons (amber-400 with gray-900 text), red-800 for overdue and delete states, and a sky-to-cream page background.
- **Type scale:** Hero text-4xl/5xl, page title text-3xl, section heading text-2xl, body text-base/lg, and details text-sm.
- **Accessibility considerations:** Visible keyboard focus outlines, labels on form fields, and buttons designed for comfortable interaction. Color contrast should be checked against WCAG requirements.
- **Shared components (`components/`):** SiteHeader, SiteFooter, PageHeading, Card, EmptyState, TaskList, PasswordInput, MoneyInput, and HouseIllustration.

## Getting Started (Local Setup)

1. Clone the repository and install dependencies:

   ```bash
   git clone https://github.com/SMcBraun/homebase.git
   cd homebase
   npm install
   ```

2. Create a PostgreSQL database. HomeBase uses Neon. In the Neon SQL Editor, run `database/schema.sql`, followed by the files in `database/migrations` in order.

3. Create a `.env.local` file in the project folder with these settings. Ask the team for the database connection string and configure a secure Auth.js secret. Never commit this file.

   ```env
   DATABASE_URL=your-postgres-connection-string
   AUTH_SECRET=your-auth-secret
   ```

4. Optional: check the database connection with:

   ```bash
   npx tsx scripts/test-db.ts
   ```

5. Start the development server and open http://localhost:3000:

   ```bash
   npm run dev
   ```

   **Mac tip:** If the database connection times out, try:

   ```bash
   NODE_OPTIONS=--dns-result-order=ipv4first npm run dev
   ```

## Deployment (Vercel)

- The GitHub repository is connected to a Vercel project.
- Pull requests receive Preview deployments, and merging into `main` updates Production.
- In Vercel, open **Settings → Environment Variables** and configure:
  - `DATABASE_URL`: The PostgreSQL connection string.
  - `AUTH_SECRET`: The secret used by Auth.js to protect authentication tokens and sessions.
- Configure these variables for the appropriate Preview and Production environments. Configure Development as well if using Vercel's development environment.
- Keep secret values out of GitHub and source code.
- Redeploy after adding or changing environment variables so the deployment uses the updated configuration.

## API Routes

All routes return JSON. Protected property, task, history, and dashboard routes require an authenticated user and return **401** when no user is signed in. Invalid input returns **400**, and a missing resource or a resource belonging to another user returns **404**.

Authentication and registration routes are accessible without an existing session.

| Method | Route | What it does |
|---|---|---|
| GET, POST | `/api/auth/[...nextauth]` | Auth.js authentication handlers, including credentials sign-in and session handling |
| POST | `/api/register` | Validates registration details, creates a user, and stores the compatible credential password hash |
| GET | `/api/dashboard?today=YYYY-MM-DD` | Returns the user's pending tasks from all properties, split into overdue and upcoming tasks using the supplied date |
| GET | `/api/properties` | Lists the authenticated user's properties in alphabetical order |
| POST | `/api/properties` | Adds a property with `name`, `location`, and optional `notes` |
| GET | `/api/properties/[propertyId]` | Retrieves one property |
| PATCH | `/api/properties/[propertyId]` | Updates a property |
| DELETE | `/api/properties/[propertyId]` | Deletes a property and its associated tasks |
| GET | `/api/properties/[propertyId]/tasks` | Lists the property's tasks, ordered by due date |
| POST | `/api/properties/[propertyId]/tasks` | Adds a task with `title`, `dueDate` (YYYY-MM-DD), and optional `category`, `description`, and `estimatedCost` |
| PATCH | `/api/properties/[propertyId]/tasks/[taskId]` | Updates a task, marks it completed with optional `completionNotes` and `actualCost`, or returns it to pending status |
| DELETE | `/api/properties/[propertyId]/tasks/[taskId]` | Deletes a task |
| GET | `/api/properties/[propertyId]/history` | Lists the property's completion records |
| PATCH | `/api/properties/[propertyId]/history/[recordId]` | Updates a completion record's notes or actual cost |
| DELETE | `/api/properties/[propertyId]/history/[recordId]` | Deletes a completion record |

**Data flow example (client → route handler → database):** The `DashboardTasks` client component calls `GET /api/dashboard`. The route handler checks the Auth.js session, queries PostgreSQL for the authenticated user's tasks, and returns the results for the dashboard to display.

## Team Workflow

- The `main` branch is protected. No direct pushes.
- Create a feature branch for each task using `feature/task-name`, for example `feature/user-auth`.
- Open a pull request to merge changes into `main`.
- At least one teammate should review and approve each pull request before merging.

## Code Quality

- Keep TypeScript strict mode enabled and avoid the explicit `any` type.
- Use Next.js App Router conventions, with Server Components by default and Client Components only where browser interaction requires them.
- Prefer Tailwind utility classes; use custom CSS only when utilities are not an appropriate fit.
- Use PascalCase for React components, camelCase for hooks and functions, and lowercase kebab-case for route segments. Follow framework conventions where they require a different filename.
- Run `npm run lint`, `npx tsc --noEmit`, and `npx prettier --check <changed files>` before requesting review.

## Testing

There is no automated test runner yet. Before pull requests, the team runs `npm run lint` and `npx tsc --noEmit`, then performs manual checks.

The manual test flow includes signing up, signing in, adding a property, adding a maintenance task, checking the Dashboard, marking a task as completed, checking Completion History, editing and deleting records, and signing out.

## Known Issues and Opportunities

- **Recurring schedules:** Recurring maintenance schedules (issue #7), such as changing an air filter every three months, are planned but not yet implemented.
- **Automated tests:** Add a test runner and automated tests for API routes and authentication flows.
- **History change log:** Completion records can be edited. A future version could keep a log of changes for a clearer audit trail.
- **Open Graph image:** Link previews do not have a dedicated image yet.
- **Dependencies:** `npm audit` has reported two package vulnerabilities that should be reviewed in a future dependency update.
- **Profile settings:** Users cannot yet change their name or password inside the application.