# Careflow frontend

Careflow is the web application for the Hospital Patient Follow-Up System. It provides a responsive workspace for administrators, doctors, nurses, and receptionists to coordinate patient records, visits, and follow-up care.

## Stack

- Next.js App Router
- React and TypeScript
- Tailwind CSS v4
- REST integration with the Spring Boot backend

## Run locally

```bash
npm install
copy .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The default API URL is `http://localhost:8080/api`; override it with `NEXT_PUBLIC_API_URL` in `.env.local`.

## Available routes

- `/` — role-ready overview dashboard with live backend metrics
- `/login` — hospital account sign-in
- `/patients` — patient registry with search
- `/follow-ups` — follow-up register and statuses
- `/appointments` — appointment workspace entry point
- `/team` — care-team administration entry point
- `/audit-logs` — protected activity and accountability entry point

## Architecture

See [ARCHITECTURE.md](./ARCHITECTURE.md) for the route, component, API, and session boundaries. The backend remains authoritative for authentication, role-based access, validation, and clinical data. The dashboard never uses fake statistics: it renders live API data, loading states, or an explicit disconnected state.

## Quality checks

```bash
npm run lint
npx tsc --noEmit
npm run build
```
