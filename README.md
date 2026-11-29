# College Event & Registration Management System

A full-stack MERN (MongoDB, Express, React + Vite, Node.js) application for managing college events and student registrations, styled with plain hand-written CSS.

## Features

- **Authentication & Roles**: JWT-based auth with `bcrypt` password hashing and role-based access (`student`, `organizer`, `admin`).
- **Event Management**: Create, edit, cancel, and browse events with search, category, date, upcoming/past filters, and pagination.
- **Event Registration**: Students can register for upcoming events, view their registrations, and cancel before the deadline. Prevents duplicates, full-event registrations, and past-deadline registrations.
- **Organizer Dashboard**: View owned events, registration counts, seat availability, and search registered attendees.

## Setup Instructions

### 1. Install dependencies
```bash
npm run install:all
```

### 2. Configure environment variables
Copy `server/.env.example` to `server/.env`:
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/college_event_system
JWT_SECRET=your_super_secret_jwt_key_change_in_production
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

### 3. Seed the database
```bash
npm run seed
```

### 4. Run both server and client
```bash
npm run dev
```
- Backend API: `http://localhost:5000`
- Frontend App: `http://localhost:5173`

## Demo Credentials (Password: `password123`)

| Role | Email |
| :--- | :--- |
| Admin | `admin@college.edu` |
| Organizer | `organizer@college.edu` |
| Student 1 | `student@college.edu` |
| Student 2 | `aisha@college.edu` |

## API Endpoints

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register a new student |
| `POST` | `/api/auth/login` | Public | Login and receive JWT |
| `GET` | `/api/auth/me` | Private | Get current user |
| `PUT` | `/api/auth/promote/:id` | Admin | Promote user role |
| `GET` | `/api/events` | Public | List events (filters + pagination) |
| `GET` | `/api/events/mine` | Organizer/Admin | List organizer's own events |
| `GET` | `/api/events/:id` | Public | Get event details |
| `POST` | `/api/events` | Organizer/Admin | Create an event |
| `PUT` | `/api/events/:id` | Owner/Admin | Update an event |
| `PUT` | `/api/events/:id/cancel` | Owner/Admin | Cancel an event |
| `POST` | `/api/events/:id/register` | Student | Register for an event |
| `GET` | `/api/events/:id/registrations` | Owner/Admin | List registered students |
| `GET` | `/api/registrations/my` | Student | View own registrations |
| `DELETE` | `/api/registrations/:id` | Student | Cancel own registration |
