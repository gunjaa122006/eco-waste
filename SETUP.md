# EcoWaste Management System Setup

## Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Create Server Directory (if needed)
```bash
mkdir -p server/uploads
```

### 3. Start the Application
```bash
npm run dev
```

This will start both the backend server (port 3001) and frontend (port 8080) simultaneously.

## Demo Credentials

### User Account
- Email: `john@example.com`
- Password: `any value`

### Admin Account
- Email: `admin@example.com`
- Password: `any value`

## Features Available

### User Features ✅
- **Awareness Video**: First-time login shows training video
- **Complaint Form**: Submit complaints with photo upload
- **Status Tracking**: View complaint status and assigned workers
- **Worker Directory**: Browse and contact waste collection workers
- **Credits System**: Earn and redeem credits (100 credits = redeem code)
- **Report System**: Report worker issues

### Admin Features ✅
- **Complaint Management**: View and assign workers to complaints
- **Report Management**: Handle user reports about workers
- **Credits Management**: Add credits to user accounts
- **Green Champion**: Display user with highest credits
- **Worker Assignment**: 5 workers available for assignment

## System Architecture

### Frontend (React + TypeScript)
- React Router for navigation
- Context API for authentication
- Tailwind CSS with custom design system
- Form handling with proper validation
- Real-time updates

### Backend (Node.js + Express)
- RESTful API endpoints
- File upload handling (multer)
- In-memory data storage
- Mock authentication
- CORS enabled

## API Endpoints

```
POST   /api/auth/login          - User authentication
GET    /api/complaints          - Get complaints (filtered by user)
POST   /api/complaints          - Create new complaint
PUT    /api/complaints/:id/assign - Assign worker to complaint
PUT    /api/complaints/:id/status - Update complaint status
GET    /api/reports             - Get all reports
POST   /api/reports             - Create new report
PUT    /api/reports/:id/status  - Update report status
POST   /api/credits/add         - Add credits to user
POST   /api/credits/redeem      - Redeem credits for code
GET    /api/workers             - Get all workers
GET    /api/users               - Get all users
GET    /api/green-champion      - Get user with highest credits
```

## Design System

The application uses a comprehensive environmental theme with:
- Primary: Environmental green (#22c55e)
- Accent: Earth tone orange (#f97316)  
- Semantic color tokens
- Consistent gradients and shadows
- Smooth animations and transitions

## File Structure

```
src/
├── components/
│   ├── Admin/           # Admin-specific components
│   ├── User/            # User-specific components
│   ├── Layout/          # Layout components
│   ├── Auth/            # Authentication components
│   └── ui/              # Reusable UI components
├── contexts/            # React contexts
├── hooks/              # Custom hooks
├── pages/              # Page components
└── lib/                # Utilities

server/
├── index.js            # Express server
└── uploads/            # Uploaded files directory
```

## Production Deployment

For production deployment:

1. Set up a proper database (PostgreSQL/MongoDB)
2. Replace mock authentication with JWT tokens
3. Add proper file storage (AWS S3/Cloudinary)
4. Implement proper error handling
5. Add rate limiting and security headers
6. Set up environment variables

## Troubleshooting

### Server Issues
- Ensure port 3001 is available
- Check if uploads directory exists

### Frontend Issues  
- Clear browser cache
- Check console for errors
- Verify API endpoints are responding

### File Upload Issues
- Ensure server/uploads directory has write permissions
- Check file size limits (currently no limit set)