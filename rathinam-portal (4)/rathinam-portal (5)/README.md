# Rathinam Portal - Gate Pass Management System

A comprehensive visitor and employee gate pass management system with QR code generation and verification.

## Features

- **Visitor Management**: Register visitors and generate passes
- **Employee Gate Passes**: Temporary and permanent pass generation
- **QR Code Integration**: Secure verification with embedded data
- **Hall Booking**: Manage hall reservations and bookings
- **User Management**: Role-based access control
- **Reports**: Comprehensive analytics and reporting
- **Helpdesk**: Ticket management system
- **Workflow Automation**: Automated approval processes

## Quick Start

### Prerequisites
- Node.js 16+
- PostgreSQL (for backend)

### Frontend Setup
1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the development server:
   ```bash
   npm run dev
   ```

### Backend Setup
1. Navigate to backend directory:
   ```bash
   cd backend
   ```

2. Install backend dependencies:
   ```bash
   npm install
   ```

3. Start the backend server:
   ```bash
   node server.js
   ```

## Usage

1. Access the application at `http://localhost:5173`
2. Login with your credentials
3. Navigate through different modules using the sidebar
4. Generate and manage visitor/employee passes
5. Book halls and manage reservations
6. View reports and analytics

## Project Structure

```
rathinam-portal/
├── src/
│   ├── components/     # React components
│   ├── hooks/         # Custom React hooks
│   ├── lib/           # Database and utilities
│   ├── utils/         # Helper functions
│   └── types.ts       # TypeScript type definitions
├── backend/           # Express.js backend
├── public/           # Static assets
└── package.json      # Dependencies and scripts
```

## License

This project is proprietary software for Rathinam Group.