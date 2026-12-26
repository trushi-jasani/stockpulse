# StockPulse Frontend (React + Vite)

Backend expected at http://localhost:8088 (see application.properties: server.port=8088).

## Run
1. Start PostgreSQL and the backend.
2. Register an account in the app (http://localhost:5173/register) and make yourself ADMIN once:
   run backend-patch/make-first-admin.sql in your database (edit the email first).
3. In `frontend`:  npm install  &&  npm run dev
4. Open http://localhost:5173 and sign in.

Dev requests to /api and /actuator are forwarded to the backend by vite.config.js (no CORS needed).
If your backend is on another port: copy .env.example to .env and set VITE_BACKEND_URL.

## Production
Set VITE_API_BASE_URL in .env, run `npm run build`, serve `dist/`.
Apply backend-patch/CorsConfig.java and backend-patch/SecurityConfig.java and add your site URL to the allowed origins.

## Who can do what (edit src/auth/permissions.js)
- ADMIN: everything, plus the Users page
- MANAGER: create/edit products, categories, warehouses
- WAREHOUSE_EMPLOYEE, USER: read-only
