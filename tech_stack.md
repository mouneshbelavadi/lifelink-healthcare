# LifeLink Medical Platform - Tech Stack

This document outlines the complete technology stack used to architect and build the LifeLink Organ Management System. The architecture follows a decoupled, full-stack MVC (Model-View-Controller) structure emphasizing database-first design, high-performance interactions, and modern UI aesthetics.

---

## 🎨 Frontend (Client-Side)
The frontend is built as a highly responsive Single Page Application (SPA) focusing on real-time data visualization and premium medical UI design.

*   **React** — Core JavaScript library for building component-based user interfaces.
*   **Vite** — Next-generation frontend tooling and bundler for instantaneous hot-module replacement (HMR).
*   **Tailwind CSS** — Utility-first CSS framework used for designing the dark-themed, glassmorphism UI without writing custom CSS.
*   **React Router DOM** — Handles client-side routing and layout wrapping (e.g., persistent sidebar).
*   **Axios** — Promise-based HTTP client equipped with global interceptors to attach JWT tokens and handle loading states seamlessly.
*   **Recharts** — Composable charting library built on React components (used for the advanced analytics pie charts and bar charts).
*   **Lucide React** — Consistent, beautiful SVG icon set.
*   **React Hot Toast** — Lightweight library for pushing real-time notification toasts to the user.
*   **Native WebSockets API** — Used alongside a custom `useWebSocket` React hook to maintain a persistent connection to the backend for live "Critical Patient" alerts.

---

## ⚙️ Backend (Server-Side)
The backend is a robust, stateless REST API server designed to handle high-concurrency requests and manage strict role-based access.

*   **Node.js** — JavaScript runtime environment powering the server.
*   **Express.js** — Fast, unopinionated web framework for Node.js used to build the RESTful routes, controllers, and middleware stack.
*   **MySQL2** — High-performance MySQL driver used with Promise-based connection pooling to execute optimized SQL queries.
*   **ws (WebSockets)** — Node.js WebSocket library attached directly to the Express HTTP server to push real-time broadcasts to active clients.
*   **JSON Web Tokens (JWT)** — Stateless, cryptographically signed tokens used for authenticating users and enforcing Admin vs. Hospital roles.
*   **Bcrypt** — Password-hashing algorithm used to securely salt and hash user passwords before database storage.
*   **Dotenv** — Loads environment variables securely from the `.env` file.
*   **CORS** — Middleware configured to securely restrict origin access to the frontend application.
*   **Nodemon** — Development utility that automatically restarts the server when file changes are detected.

---

## 🗄️ Database (Persistence Layer)
The database is the true powerhouse of the application, utilizing advanced DBMS concepts to guarantee data integrity, relational mapping, and ACID compliance.

*   **MySQL (v8+)** — The core Relational Database Management System (RDBMS).
*   **3NF Normalization** — The schema is rigorously normalized into 8 interconnected tables (`Users`, `Hospitals`, `Donors`, `Patients`, `Matches`, `Organ_Requests`, `Blood_Compatibility`, `Audit_Logs`) using explicit Foreign Keys.
*   **Stored Procedures** — Complex, multi-step actions (like `sp_confirm_match`) are wrapped in atomic `START TRANSACTION` blocks. If any step fails, it `ROLLBACK`s entirely to prevent orphaned data.
*   **Autonomous Triggers** — `AFTER INSERT`, `UPDATE`, and `DELETE` triggers are hardcoded into the tables to automatically intercept row changes and dump the `JSON_OBJECT()` payloads into the `Audit_Logs` table without requiring backend logic.
*   **Dynamic Views** — Features like the MELD-inspired Priority Queue are computed instantly by MySQL `VIEWS` (e.g., `vw_waiting_queue`) using `DATEDIFF()` and weighted urgency math before data ever reaches the API.
*   **Table Introspection** — The database is queried dynamically via `information_schema` to power the custom SQL Query Panel IDE.
