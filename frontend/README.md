# Frontend Setup Guide

## Overview

The frontend is a Next.js 16.4.6 + React 19 application for managing cooking recipes.

## Quick Start with Docker

```bash
# Navigate to frontend directory
cd frontend

# Start frontend container
docker compose up frontend -d

# Access the application: http://localhost:3000
```

## Manual Setup

### Prerequisites

- **Node.js 20.x or higher**
- npm or yarn package manager
- Backend API running on `http://localhost:5000`

### Installation

```bash
# Install dependencies
npm install

# Or with yarn
yarn install
```

### Running the Frontend

```bash
# Start the Next.js development server
npm run dev

# Or with yarn
yarn dev

# Access at: http://localhost:3000
```

### Docker Setup

```bash
# Build and start frontend container
docker compose up frontend -d

# Access logs
docker compose logs -f frontend

# Stop frontend container
docker compose stop frontend
```

## Development

### Available Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
```

### Environment Variables

Create a `.env.local` file in the frontend directory:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
```

## Architecture

- **Framework**: Next.js 16.4.6
- **UI Library**: React 19
- **Styling**: (Check package.json for styling dependencies)
- **API Communication**: Fetch/Axios to backend endpoints

## Notes

- The frontend API client is configured to connect to the backend
- Image URLs in the frontend should point to `/api/images/<id>` (relative to backend)
- All API requests should go through the backend API endpoints