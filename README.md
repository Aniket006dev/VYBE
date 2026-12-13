# VYBE

VYBE is an event discovery and ticket booking app with a React/Vite frontend and an Express/Mongoose API.

## Run locally

Start the API and frontend in separate terminals:

```sh
cd backend
npm install
copy .env.example .env
npm run dev
```

```sh
cd frontend
npm install
npm run dev
```

The frontend calls `http://localhost:4000/api` by default. Set `backend_API_URL` in `frontend/.env` to use a different API address. Backend configuration is documented in `backend/.env.example`.

## Render deployment

The root `render.yaml` defines a Render Blueprint with a Node API and a static frontend. In Render, create a new Blueprint from the repository and provide the prompted values for `MONGODB_URI`, `SEED_ADMIN_EMAIL`, and `SEED_ADMIN_PASSWORD`. Render generates `JWT_SECRET`. The frontend API URL, production CORS origin, health check, and single-page-app rewrite are configured in the Blueprint.

Before deploying, commit the application folders and this Blueprint. This checkout currently has the `backend/` and `frontend/` folders untracked, so they will not be included in a deployment until they are committed. In Render, seed the admin once after the API is available by running `npm run seed:admin` from the backend service shell with its seed environment variables set.


Use a MongoDB replica set for booking and cancellation transactions; MongoDB Atlas provides this. Ensure the Atlas network access rules allow connections from the deployed API. API health is available at `/api/health`, and API documentation at `/api-docs`.

## App capabilities

- Public event discovery, registration, login, and booking history
- Admin event management and booking search
- User booking and cancellation with server-side authorization
