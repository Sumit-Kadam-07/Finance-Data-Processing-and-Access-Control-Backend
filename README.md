# Finance Data Processing Dashboard - Assignment Submission

## Assignment Overview

This project implements a full-stack finance data processing and access control dashboard. The backend provides RESTful APIs for user management, financial record operations, and analytics, while the frontend offers an interactive interface for data visualization and management.

## Features Implemented

- **User Authentication & Authorization**
  - JWT-based authentication
  - Role-based access control (Viewer, Analyst, Admin)
  - Secure password hashing with bcryptjs

- **Financial Records Management**
  - CRUD operations for financial records
  - Soft delete functionality
  - Advanced filtering (by type, category, date range)
  - Search functionality
  - Pagination support

- **Dashboard Analytics**
  - Income/expense summaries
  - Category-wise breakdowns
  - Monthly trends
  - Recent transactions view

- **API Documentation**
  - Swagger/OpenAPI documentation
  - Comprehensive endpoint coverage

- **Frontend Interface**
  - React-based dashboard
  - Login/authentication forms
  - Data visualization components
  - Admin panel for record management

## Technology Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB Atlas** - Cloud database
- **Mongoose** - ODM for MongoDB
- **JWT** - Authentication tokens
- **bcryptjs** - Password hashing
- **express-validator** - Input validation
- **Swagger** - API documentation

### Frontend
- **React** - UI library
- **Vite** - Build tool and dev server
- **CSS** - Styling

## Project Structure

```
├── frontend/              # React frontend source
│   ├── src/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── styles.css
│   └── index.html
├── public/                # Static assets
├── src/                   # Backend source
│   ├── config/
│   │   ├── db.js
│   │   └── swagger.js
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── utils/
│   └── validators/
├── package.json
├── vite.config.js
└── README.md
```

## Installation & Setup

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn
- MongoDB Atlas account (for database)

### Step-by-Step Setup

1. **Clone or Download the Project**
   ```bash
   # If cloning from repository
   git clone <repository-url>
   cd <project-directory>
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Environment Configuration**
   
   The project uses a `.env` file for configuration. The required variables are:
   
   ```env
   PORT=5001
   NODE_ENV=development
   MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-url>/<database>?retryWrites=true&w=majority
   JWT_SECRET=<your-secure-jwt-secret>
   JWT_EXPIRES_IN=1d
   ```
   
   **Important Notes:**
   - Replace `<username>`, `<password>`, `<cluster-url>`, and `<database>` with your MongoDB Atlas credentials
   - Use a strong, unique JWT secret (at least 32 characters)
   - Ensure your MongoDB Atlas IP whitelist includes your current IP address

4. **Database Setup**
   - Create a MongoDB Atlas cluster
   - Whitelist your IP address in Network Access
   - Create a database user with read/write permissions
   - Update the `MONGODB_URI` in `.env` with your connection string

5. **Build the Frontend**
   ```bash
   npm run build
   ```

6. **Start the Server**
   ```bash
   npm run dev
   ```

7. **Access the Application**
   - Frontend: `http://localhost:5001`
   - API Documentation: `http://localhost:5001/api/docs`

## Development Mode

To run frontend and backend separately during development:

```bash
# Terminal 1: Backend
npm run dev

# Terminal 2: Frontend
npm run client:dev
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login

### Users
- `GET /api/users` - Get all users (Admin only)
- `PUT /api/users/:id/role` - Update user role (Admin only)

### Records
- `GET /api/records` - Get financial records (with filtering/pagination)
- `POST /api/records` - Create new record
- `PUT /api/records/:id` - Update record
- `DELETE /api/records/:id` - Soft delete record

### Dashboard
- `GET /api/dashboard/summary` - Get financial summary
- `GET /api/dashboard/trends` - Get monthly trends
- `GET /api/dashboard/categories` - Get category breakdowns

## User Roles & Permissions

- **Viewer**: Can view records and dashboard analytics
- **Analyst**: Can view and create records
- **Admin**: Full access including user management and all record operations

## Testing the Application

1. Register a new user account
2. Login with the credentials
3. Create some financial records
4. Explore the dashboard analytics
5. Test different user roles (create multiple accounts)

## Troubleshooting

### Common Issues

1. **MongoDB Connection Error**
   - Verify MongoDB Atlas IP whitelist
   - Check connection string in `.env`
   - Ensure database user has correct permissions

2. **Port Already in Use**
   - Change PORT in `.env` to an available port
   - Kill processes using the port: `npx kill-port 5001`

3. **Frontend Not Loading**
   - Ensure `npm run build` completed successfully
   - Check that `dist/` folder exists
   - Clear browser cache

4. **JWT Authentication Issues**
   - Verify JWT_SECRET is set correctly
   - Check token expiration settings

## Assignment Requirements Met

- [x] User authentication and authorization
- [x] Role-based access control
- [x] CRUD operations for financial data
- [x] Data filtering and search
- [x] Dashboard with analytics
- [x] API documentation
- [x] Frontend interface
- [x] Secure coding practices
- [x] Proper project structure
- [x] Environment configuration

## Submission Notes

- All code is original and properly documented
- Security best practices implemented (password hashing, input validation, CORS, Helmet)
- Error handling and logging included
- Code follows consistent formatting and naming conventions
- Database schema properly designed with relationships
```

```bash
npm run client:dev
```

The Vite dev server runs on `http://localhost:5173` and proxies `/api` requests to `http://localhost:5000`.

## Roles and Access

- `viewer`: can read records only
- `analyst`: can read records and access summary analytics
- `admin`: full access, including user management and record CRUD

## Main API Endpoints

### Auth

- `POST /api/auth/register`
- `POST /api/auth/login`

### Users

- `GET /api/users` (Admin only)
- `PATCH /api/users/:id` (Admin only)

### Financial Records

- `POST /api/records` (Admin only)
- `GET /api/records` (Authenticated users)
- `PATCH /api/records/:id` (Admin only)
- `DELETE /api/records/:id` (Admin only, soft delete)

### Dashboard

- `GET /api/dashboard/summary` (Admin and Analyst)

## Filtering Example

```http
GET /api/records?type=income&category=salary&startDate=2024-01-01&endDate=2024-12-31&page=1&limit=10
Authorization: Bearer <token>
```

## Example Requests and Responses

### Register User

Request:

```json
{
  "name": "Alice Smith",
  "email": "alice@example.com",
  "password": "StrongPass123",
  "role": "viewer"
}
```

Response:

```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "token": "jwt_token_here",
    "user": {
      "id": "66b0f4bb8e6a3f0012abc123",
      "name": "Alice Smith",
      "email": "alice@example.com",
      "role": "viewer",
      "status": "active"
    }
  }
}
```

### Login User

Request:

```json
{
  "email": "alice@example.com",
  "password": "StrongPass123"
}
```

Response:

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "jwt_token_here",
    "user": {
      "id": "66b0f4bb8e6a3f0012abc123",
      "name": "Alice Smith",
      "email": "alice@example.com",
      "role": "viewer",
      "status": "active"
    }
  }
}
```

### Create Financial Record

Request:

```json
{
  "amount": 3500,
  "type": "income",
  "category": "salary",
  "date": "2024-08-01",
  "notes": "August salary"
}
```

Response:

```json
{
  "success": true,
  "message": "Financial record created successfully",
  "data": {
    "_id": "66b102f38e6a3f0012abc555",
    "amount": 3500,
    "type": "income",
    "category": "salary",
    "date": "2024-08-01T00:00:00.000Z",
    "notes": "August salary",
    "isDeleted": false,
    "createdBy": "66b0f4bb8e6a3f0012abc123"
  }
}
```

### Get Records

Request:

```http
GET /api/records?type=expense&search=travel&page=1&limit=5
Authorization: Bearer <token>
```

Response:

```json
{
  "success": true,
  "pagination": {
    "total": 12,
    "page": 1,
    "limit": 5,
    "totalPages": 3
  },
  "data": []
}
```

### Dashboard Summary

Request:

```http
GET /api/dashboard/summary?startDate=2024-01-01&endDate=2024-12-31
Authorization: Bearer <token>
```

Response:

```json
{
  "success": true,
  "data": {
    "totalIncome": 120000,
    "totalExpenses": 45000,
    "netBalance": 75000,
    "categoryWiseTotals": [
      {
        "category": "salary",
        "type": "income",
        "total": 120000
      }
    ],
    "monthlyTrends": [
      {
        "year": 2024,
        "month": 1,
        "type": "income",
        "total": 10000
      }
    ],
    "recentTransactions": []
  }
}
```

## Notes

- Records are soft-deleted using `isDeleted`
- Inactive users cannot access protected APIs
- Dashboard analytics support the same filters as the records listing
- Add a seed script or tests next if you want to extend this into a fuller production setup
