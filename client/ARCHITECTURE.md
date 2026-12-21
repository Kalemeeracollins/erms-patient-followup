# Careflow frontend architecture

The frontend is a Next.js App Router application with a deliberately small, feature-oriented structure:

```text
client/
├── app/                         # Route composition and page entry points
│   ├── page.tsx                 # Dashboard route
│   ├── login/page.tsx           # Authentication route
│   └── <module>/page.tsx        # Patient, follow-up, visit, appointment, and operations routes
├── components/
│   ├── app-shell.tsx            # Responsive navigation and top bar
│   ├── dashboard/               # Dashboard UI and live data states
│   ├── patients/                # Patient-specific components
│   ├── followups/               # Follow-up-specific components
│   ├── visits/                  # Consultation and clinical-note workflows
│   ├── appointments/            # Appointment scheduling workflow
│   └── <module>/                # Laboratory, medication, billing, documents, reports, audit
│   └── icons.tsx                # Shared, dependency-free icons
└── lib/
    ├── api.ts                   # Typed API boundary and auth header handling
    └── types.ts                 # Shared frontend domain contracts
```

## Runtime boundaries

- Server route files compose the page shell and feature components.
- Interactive features are client components and own only their local loading, error, and filter state.
- `lib/api.ts` is the only HTTP boundary. It reads the access token from browser storage and exposes typed methods instead of leaking `fetch` calls throughout the UI.
- The dashboard never invents metrics: it renders backend data, loading skeletons, or an explicit disconnected state.
- The backend remains the authority for authentication, roles, validation, and clinical data permissions.

Set `NEXT_PUBLIC_API_URL` in `.env.local` when the API is not running at `http://localhost:8080/api`.
