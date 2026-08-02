# KIRA Clinic Healthcare Backend API

A secure, production-ready backend API for the KIRA Clinic healthcare website. This API handles appointment booking, contact inquiries, and admin management of clinic operations.

## Features

- ✅ **Appointment Booking System** - Secure appointment scheduling with validation
- ✅ **Contact Form Management** - Capture and manage patient inquiries
- ✅ **Admin Dashboard API** - Manage appointments and messages with JWT authentication
- ✅ **Security First**
  - Bcrypt password hashing
  - JWT-based admin authentication
  - Rate limiting on public endpoints
  - SQL injection prevention with parameterized queries
  - Input validation and sanitization
  - CORS protection
  - Secure HTTP headers with Helmet.js
- ✅ **Comprehensive Logging** - Track errors and important events

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MySQL
- **Authentication**: JWT (JSON Web Tokens) + Bcrypt
- **Validation**: express-validator
- **Security**: Helmet.js, CORS, Rate Limiting

## Project Structure

```
backend/
├── src/
│   ├── controllers/        # Business logic for routes
│   ├── routes/             # API endpoint definitions
│   ├── middleware/         # Auth, validation, error handling
│   ├── db/                 # Database connection and migrations
│   ├── utils/              # Logging and helpers
│   └── server.js           # Application entry point
├── logs/                   # Application logs (auto-created)
├── .env.example            # Environment variables template
├── package.json            # Dependencies
└── README.md              # This file
```

## Prerequisites

- Node.js (v14 or higher)
- MySQL (v5.7 or higher)
- npm or yarn

## Installation

### 1. Clone and Setup

```bash
cd backend
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env` and update with your configuration:

```bash
cp .env.example .env
```

Edit `.env` with your database credentials and secrets:

```env
# Database
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_secure_password
DB_NAME=kira_clinic

# Server
PORT=3000
NODE_ENV=development

# JWT
JWT_SECRET=your_super_secret_key_change_this_in_production
JWT_EXPIRY=24h

# CORS
CORS_ORIGIN=http://localhost:3000,https://kira-clinic.web.app

# Admin (for initial setup)
ADMIN_USERNAME=admin
ADMIN_PASSWORD=change_this_secure_password
```

### 3. Create Database and Tables

```bash
npm run migrate
```

This will:
- Create the `kira_clinic` database
- Create all necessary tables (`appointments`, `contact_messages`, `admins`)

### 4. Seed Admin User

```bash
npm run seed
```

This creates an initial admin user with credentials from your `.env` file.

### 5. Start the Server

**Development (with auto-reload):**
```bash
npm run dev
```

**Production:**
```bash
npm start
```

The server will start on the port specified in `.env` (default: 3000).

Access the health check: `http://localhost:3000/api/health`

## API Endpoints

### Public Endpoints (Rate Limited)

#### POST /api/appointments
Book a new appointment

**Request Body:**
```json
{
  "full_name": "John Doe",
  "email": "john@example.com",
  "phone": "+250788123456",
  "preferred_date": "2024-12-20",
  "preferred_time": "14:30",
  "service": "General Checkup",
  "notes": "Please call before arrival"
}
```

**Success Response (201):**
```json
{
  "success": true,
  "message": "Appointment booked successfully! We will confirm your appointment soon.",
  "data": {
    "id": 1,
    "full_name": "John Doe",
    "email": "john@example.com",
    "preferred_date": "2024-12-20",
    "preferred_time": "14:30",
    "service": "General Checkup",
    "status": "pending"
  }
}
```

**Service Options:**
- `Treatment`
- `Laboratory Test`
- `Vaccination`
- `General Checkup`

#### POST /api/contact
Send a contact/inquiry message

**Request Body:**
```json
{
  "full_name": "Jane Smith",
  "email": "jane@example.com",
  "phone": "+250788654321",
  "message": "I would like to inquire about dental services and pricing."
}
```

**Success Response (201):**
```json
{
  "success": true,
  "message": "Thank you for contacting us! We will get back to you soon.",
  "data": {
    "id": 1,
    "full_name": "Jane Smith",
    "email": "jane@example.com"
  }
}
```

### Admin Endpoints (JWT Protected)

All admin endpoints require a JWT token in the `Authorization` header:
```
Authorization: Bearer <your_jwt_token>
```

#### POST /api/admin/login
Authenticate and get JWT token

**Request Body:**
```json
{
  "username": "admin",
  "password": "your_password"
}
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "admin": {
    "id": 1,
    "username": "admin"
  }
}
```

#### GET /api/admin/appointments
Get all appointments with filters and pagination

**Query Parameters:**
- `status`: Filter by status (`pending`, `confirmed`, `cancelled`)
- `date`: Filter by preferred date (YYYY-MM-DD)
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 10)

**Example:**
```
GET /api/admin/appointments?status=pending&page=1&limit=20
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "full_name": "John Doe",
      "email": "john@example.com",
      "phone": "+250788123456",
      "preferred_date": "2024-12-20",
      "preferred_time": "14:30",
      "service": "General Checkup",
      "notes": "Please call before arrival",
      "status": "pending",
      "created_at": "2024-11-15T10:30:00.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 45,
    "pages": 3
  }
}
```

#### PATCH /api/admin/appointments/:id
Update appointment status

**Request Body:**
```json
{
  "status": "confirmed"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Appointment status updated successfully",
  "data": {
    "id": 1,
    "status": "confirmed"
  }
}
```

#### GET /api/admin/messages
Get all contact messages with filters and pagination

**Query Parameters:**
- `is_read`: Filter by read status (`true` or `false`)
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 10)

**Example:**
```
GET /api/admin/messages?is_read=false&page=1
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "full_name": "Jane Smith",
      "email": "jane@example.com",
      "phone": "+250788654321",
      "message": "I would like to inquire about dental services...",
      "is_read": false,
      "created_at": "2024-11-15T11:20:00.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 12,
    "pages": 2
  }
}
```

#### PATCH /api/admin/messages/:id/read
Mark a contact message as read

**Response:**
```json
{
  "success": true,
  "message": "Message marked as read",
  "data": {
    "id": 1
  }
}
```

## Error Handling

The API returns consistent error responses:

**Validation Error (400):**
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    "Valid email address is required",
    "Valid phone number is required"
  ]
}
```

**Authentication Error (401):**
```json
{
  "success": false,
  "message": "Invalid credentials"
}
```

**Authorization Error (403):**
```json
{
  "success": false,
  "message": "Invalid token. Access denied."
}
```

**Rate Limit Error (429):**
```json
{
  "success": false,
  "message": "Too many requests. Please try again later."
}
```

## Frontend Integration

### Example: Book Appointment

```javascript
const bookAppointment = async (formData) => {
  try {
    const response = await fetch('https://your-api-domain/api/appointments', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(formData)
    });

    const data = await response.json();

    if (data.success) {
      alert(data.message);
      // Show appointment confirmation
    } else {
      alert(data.errors?.join('\n') || data.message);
    }
  } catch (error) {
    console.error('Error:', error);
    alert('Failed to book appointment. Please try again.');
  }
};
```

### Example: Admin Login

```javascript
const loginAdmin = async (username, password) => {
  try {
    const response = await fetch('https://your-api-domain/api/admin/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ username, password })
    });

    const data = await response.json();

    if (data.success) {
      // Store token in localStorage or sessionStorage
      localStorage.setItem('adminToken', data.token);
      // Redirect to admin dashboard
    } else {
      alert(data.message);
    }
  } catch (error) {
    console.error('Error:', error);
  }
};
```

### Example: Fetch Appointments with Token

```javascript
const fetchAppointments = async (token, status = null) => {
  try {
    let url = 'https://your-api-domain/api/admin/appointments?page=1&limit=20';
    if (status) {
      url += `&status=${status}`;
    }

    const response = await fetch(url, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    const data = await response.json();
    return data.data;
  } catch (error) {
    console.error('Error fetching appointments:', error);
  }
};
```

## Security Best Practices

1. **Environment Variables**: Never commit `.env` files. Always use `.env.example` as a template.
2. **JWT Secrets**: Use a strong, randomly generated secret in production.
3. **Password Policy**: Enforce strong password requirements for admin accounts.
4. **HTTPS**: Always use HTTPS in production.
5. **Regular Updates**: Keep dependencies updated with `npm audit` and `npm update`.
6. **Logging**: Monitor logs for suspicious activity.
7. **Backups**: Regularly backup your database.
8. **Rate Limiting**: Adjust rate limits based on your expected traffic.

## Logging

Application logs are stored in `backend/logs/app.log`. Logs include:
- Error details
- Important events (logins, data creation)
- Rate limit violations
- Warnings

Logs do not contain sensitive information like passwords or full personal data.

## Troubleshooting

### Database Connection Failed

**Issue**: "Error: connect ECONNREFUSED 127.0.0.1:3306"

**Solution**:
1. Ensure MySQL server is running
2. Check `.env` database credentials
3. Verify MySQL is listening on the configured port

### Migrations Failed

**Issue**: "Migration failed: Unknown database 'kira_clinic'"

**Solution**:
1. Ensure MySQL root credentials are correct in `.env`
2. Make sure MySQL user has CREATE DATABASE privileges
3. Run migration with proper credentials:
   ```bash
   npm run migrate
   ```

### Rate Limit Issues

**Issue**: Getting 429 errors too frequently

**Solution**:
Adjust rate limiter in `src/middleware/rateLimiter.js`:
- Increase `windowMs` (time window in milliseconds)
- Increase `max` (maximum requests per window)

### JWT Token Expired

**Issue**: Admin gets logged out after 24 hours

**Solution**: 
This is by design for security. Admin needs to login again. To change token expiry, modify `JWT_EXPIRY` in `.env`.

## Production Deployment

### Environment Setup

1. Update `.env` with production values:
   ```env
   NODE_ENV=production
   JWT_SECRET=use_a_strong_random_string_here
   DB_PASSWORD=strong_database_password
   CORS_ORIGIN=https://kira-clinic.web.app
   ```

2. Set proper file permissions:
   ```bash
   chmod 600 .env
   ```

3. Use a process manager like PM2:
   ```bash
   npm install -g pm2
   pm2 start src/server.js --name "kira-clinic-api"
   pm2 save
   pm2 startup
   ```

4. Set up a reverse proxy (Nginx/Apache) pointing to your API

5. Enable HTTPS with SSL certificates (Let's Encrypt recommended)

## Support and Maintenance

For issues or questions:
- Check the logs in `logs/app.log`
- Review validation errors in API responses
- Ensure all environment variables are correctly set
- Keep Node.js and dependencies updated

## License

MIT License - Feel free to use this backend for your healthcare clinic.
