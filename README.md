# VYBE

VYBE is a premium event discovery and ticket booking platform. This repository is being built in reviewable phases from the product specification.

## Phase 1: public discovery foundation

The current phase provides a responsive React/Vite landing page and the initial visual system. The event cards are illustrative UI content only: there is no backend, authentication, or booking behavior in this phase. Ticket purchases must not be represented as successful until the API is implemented and confirms them.

## Technology

- React and Vite
- React Router, Axios, Lucide React, Framer Motion
- Tailwind CSS (available alongside the custom design system)
- React Hook Form and Zod dependencies reserved for validated forms in later phases

## Run locally

```sh
npm install
npm run dev
```

The app runs on the local URL printed by Vite. Use `npm run build` to create a production build and `npm run preview` to serve it locally.

## Planned architecture

The implementation will grow into a public application and a separate role-protected admin application, backed by an Express API and MongoDB. Business rules will live in services; request validation and authorization will be enforced on the server. Booking seat adjustments must use atomic database updates. API and UI features will receive tests in their corresponding phases.

## Configuration

No secrets or environment configuration are needed for the landing page. A backend `.env.example` will be added with the API and database phase.
