# FlexManager – Gym Membership Management System

FlexManager is a web application designed to help gym staff manage
memberships, attendance, reservations, and daily gym operations.

Developed for CPRG 306 – Web Development II at SAIT.

## Team – GJ Codes

- Gaurab Sapkota – Frontend Development and UI Design
- Juan Carlo Garcia – Backend Development, Database, Integration, and Deployment

## Features

- User authentication and role-based access
- Dashboard and gym statistics
- Member and membership management
- Attendance check-in and check-out
- Facility reservations
- Inventory and store management
- Reports and activity tracking

## Technologies Used

- Next.js, React, and TypeScript
- Tailwind CSS
- Node.js and REST APIs
- Supabase Authentication and PostgreSQL
- GitHub and Vercel

## Installation

Clone the repository:

```bash
git clone -b feature/backend-integration https://github.com/juancg15/flexmanager.git
cd flexmanager
npm install
```

Create a `.env.local` file with your Supabase configuration:

```env
NEXT_PUBLIC_SUPABASE_URL=https://dupaqvdjftqtmbcnasrh.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_nk7_k9rb13D1GOG2mL9R-Q_UsfHwjZr
```

A configured Supabase database is required. The included SQL scripts
may not reflect all recent database changes.

Start the application:

```bash
npm run dev
```

Open http://localhost:3000.

## Live Website

https://flexmanager123.vercel.app

Test login credentials are provided separately through Brightspace.

## Course Information

- Institution: SAIT
- Course: CPRG 306 – Web Development II
- Semester: Fall 2026
