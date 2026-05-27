# LifeLink Full-Stack Organ Management System

## Setup Steps
1. Start MySQL, create database: `mysql -u root < database/01_schema.sql`
2. Run seeds: `mysql -u root lifelink_db < database/02_seeds.sql`
3. Run triggers: `mysql -u root lifelink_db < database/03_triggers.sql`
4. Run indexes: `mysql -u root lifelink_db < database/04_indexes.sql`
5. Run procedures/views: `mysql -u root lifelink_db < database/05_procedures_views.sql`
6. `cd backend && npm run dev`
7. `cd frontend && npm run dev`
8. Open `http://localhost:3000` — login: **admin** / **admin123**

## Demo Order for Viva
1. `/query-panel` → run "Smart Match Engine" query first (most impressive)
2. `/match` → find matches for a critical patient
3. `/query-panel` → EXPLAIN tab to show index usage
4. `/donors` → add a donor, go to `/logs` to show trigger fired
5. `/query-panel` → run "View: Active Matches" to show the 5-table view
6. `/analytics` → show charts
