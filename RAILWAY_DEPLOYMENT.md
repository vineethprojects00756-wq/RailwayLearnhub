# Railway Deployment

This project is now set up to run on Railway as a single web service:

- `backend` runs the Express API and Socket.IO server
- `frontend` is built with Vite during deploy
- Express serves `frontend/dist` in production

## Railway Setup

1. Create a new Railway project from this repository.
2. Keep the project root as the service root.
3. Railway will read [`railway.json`](./railway.json) and use:
   - build: `npm run railway:build`
   - start: `npm start`

## Required Variables

Set these in Railway:

- `NODE_ENV=production`
- `MONGO_DB=...`
- `JWT_KEY=...`
- `APP_URL=https://<your-service>.up.railway.app`
- `CORS_ORIGIN=https://<your-service>.up.railway.app`

Use [`backend/.env.example`](./backend/.env.example) as the reference for optional variables like email and cloud storage.

## Notes

- `VITE_API_BASE_URL` is not required for Railway in the single-service setup.
- Railway injects `PORT` automatically.
- The app serves uploaded files from `/uploads`.
- Client-side routes like `/dashboard` now fall back to the built React app correctly.
