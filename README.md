# Student Mini Project Management Portal

A modern, responsive full-stack application built using **React (Vite) + Tailwind CSS (v4)** for the frontend and **Node.js (Express) + MongoDB** for the backend.

## Key Features

- **Stats Dashboard**: Real-time project metrics (Total, Pending, In Progress, Completed).
- **Full CRUD operations**: Create, read, update, and delete student mini projects.
- **Search, Filter, & Sort**: Search by title/description, filter by status, and sort by creation date.
- **Resilient Storage**: Automatic database fallback to an in-memory data store if MongoDB fails or is not connected.
- **Dark Mode**: Smooth dark/light transition saved via `localStorage`.
- **Validation**: Full input validation on both client (React forms) and server (Express validator).
- **UX Polish**: Toast notifications, deletion confirmation modals, loading spinner, and engaging empty-state screens.

## Quick Start

### Prerequisites

- Node.js (v16+)
- MongoDB (optional, server automatically falls back to in-memory mode if MongoDB is not available)

### Installation

To install all dependencies for both the backend and frontend at once, run:

```bash
npm run install:all
```

### Running the App

To start both the backend server and frontend development server concurrently, run:

```bash
npm run dev
```

The frontend will run at `http://localhost:5173/` and the backend at `http://localhost:5000/`.
