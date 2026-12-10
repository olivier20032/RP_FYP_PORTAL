# RP Musanze College – Final Year Project Portal

A Node.js + Express + MySQL web application based on the uploaded Practical Work of NodeJS brief.

## Features
- Student account registration and login using registration number + password.
- Admin and supervisor login using email + password.
- Search approved/completed projects to reduce duplicate project ideas.
- Students create, view, edit and delete their own Draft/Rejected proposals.
- Students submit proposals to the program.
- Admin reviews proposals, approves/rejects them, leaves feedback and assigns supervisors.
- Admin creates supervisor accounts and manages program/options.
- Supervisors view assigned projects and communicate with students.
- Passwords are stored as bcrypt hashes; SQL queries use parameterized statements.

## Requirements
- Node.js (LTS recommended)
- MySQL Server / XAMPP
- VS Code or another editor

## Installation (Windows)
1. Extract the ZIP file.
2. Open the extracted `RP_FYP_PORTAL` folder in VS Code.
3. Open a terminal in that folder.
4. Install packages:
   ```bash
   npm install
   ```
5. Create the database:
   - Open phpMyAdmin or MySQL.
   - Import `database/fyp.sql`.
6. Copy `.env.example` to `.env` and set your MySQL username/password.
   ```env
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=
   DB_NAME=fyp
   SESSION_SECRET=use_a_long_random_secret
   ```
7. Create the first administrator:
   ```bash
   node scripts/create-admin.js admin@example.com "Admin123!" "Portal Administrator"
   ```
8. Start the application:
   ```bash
   npm start
   ```
9. Open `http://localhost:3000`.

## First use
1. Admin logs in using `admin@example.com` and `Admin123!`.
2. Admin adds the correct program/option codes from **Manage Options**.
3. Admin creates supervisor accounts.
4. Students register using their college registration numbers.
5. Students search existing projects, then create and submit a proposal.
6. Admin reviews the proposal, adds feedback, and assigns a supervisor.
7. Supervisor and student communicate through the project Messages page.

## Project structure
```text
RP_FYP_PORTAL/
├── database/fyp.sql
├── public/css/style.css
├── scripts/create-admin.js
├── src/
│   ├── db.js
│   ├── middleware/auth.js
│   └── routes/
│       ├── auth.js
│       ├── student.js
│       ├── admin.js
│       └── supervisor.js
├── views/
│   ├── partials/
│   ├── auth/
│   ├── student/
│   ├── admin/
│   └── supervisor/
├── .env.example
├── package.json
└── server.js
```

## Important notes
- The brief's original database diagram lists Student, Option, Department, Project and Supervisor. This implementation keeps those concepts and adds authentication fields, project ownership/status, supervisor assignment, and messages so the requested workflow can operate.
- The `options` table is used as the program/option selected by students and projects. The `departments` table is included as requested in the brief.
- Uploaded dissertation/source-code fields currently store a path or repository URL, not file uploads. This keeps the starter project simple; actual secure file upload can be added if required.
- Before public deployment, use HTTPS, a strong session secret, secure cookie settings, CSRF protection, rate limiting, input validation, and a production session store. Change the starter admin password immediately.
- The sample database seeds one IT option and ICT department. Add the actual options/programs for your class using the admin page.
