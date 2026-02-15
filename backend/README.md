# Backend - Authentication System

Express.js backend API for user authentication with email verification, OTP login, JWT tokens, and Redis caching.

## 🚀 Tech Stack

- **Express 5.2.1** - Web Framework
- **MongoDB & Mongoose 9.1.5** - Database & ODM
- **Redis 5.10.0** - Caching & Session Management
- **JWT (jsonwebtoken 9.0.3)** - Token-based Authentication
- **Bcrypt 6.0.0** - Password Hashing
- **Nodemailer 7.0.13** - Email Service
- **Zod 4.3.6** - Schema Validation
- **Cookie Parser** - Parse HTTP cookies
- **CORS** - Cross-Origin Resource Sharing

## 📁 Project Structure

```
backend/
├── config/
│   ├── db.js                 # MongoDB connection
│   ├── redis.js              # Redis configuration
│   ├── generateToken.js      # JWT token generation & verification
│   ├── csrfMiddleware.js     # CSRF token protection
│   ├── sendMail.js           # Email service configuration
│   ├── html.js               # Email HTML templates
│   └── zod.js                # Zod validation schemas
├── controllers/
│   └── user.js               # User controller (auth logic)
├── middlewares/
│   ├── isAuth.js             # Authentication middleware
│   └── TryCatch.js           # Error handling wrapper
├── models/
│   └── user.js               # User MongoDB schema
├── routes/
│   └── user.js               # User routes
└── index.js                  # Entry point
```

## 🔑 Key Features

### Authentication System
- ✅ User Registration with Email Verification
- ✅ Email Verification Token (expires in 5 minutes)
- ✅ Login with Email & Password
- ✅ OTP-based Two-Factor Authentication
- ✅ JWT Access & Refresh Tokens
- ✅ CSRF Token Protection
- ✅ Role-based Access Control (Admin)
- ✅ Rate Limiting with Redis
- ✅ Secure Password Hashing with Bcrypt
- ✅ HTTP-only Cookies for Tokens

### Security Features
- **CSRF Protection** - Prevents Cross-Site Request Forgery
- **JWT Tokens** - Access token (15min) & Refresh token (7 days)
- **Redis Caching** - Token blacklisting, rate limiting, OTP storage
- **Input Sanitization** - mongo-sanitize prevents NoSQL injection
- **Zod Validation** - Schema validation for user inputs
- **Secure Cookies** - HTTP-only, Secure (in production), SameSite

## 🛠️ Installation & Setup

### Prerequisites
- Node.js (v18 or higher)
- MongoDB running locally or MongoDB Atlas
- Redis server running
- Email service (Gmail, SMTP)

### Install Dependencies
```bash
npm install
```

### Environment Variables
Create a `.env` file in the backend root:

```env
# Server
PORT=3000

# MongoDB
MONGO_URI=mongodb://localhost:27017/auth-app
# or MongoDB Atlas: mongodb+srv://username:password@cluster.mongodb.net/dbname

# Redis
REDIS_URL=redis://localhost:6379
# or Redis Cloud: redis://username:password@host:port

# JWT Secrets
JWT_SECRET=your_jwt_secret_key_here
JWT_REFRESH_SECRET=your_refresh_secret_key_here

# CSRF Secret
CSRF_SECRET=your_csrf_secret_key_here

# Email Configuration (Gmail Example)
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-specific-password
EMAIL_FROM=your-email@gmail.com

# Frontend URL
FRONTEND_URL=http://localhost:5173

# Node Environment
NODE_ENV=development
```

### Run Development Server
```bash
npm run dev
```
Backend will run on `http://localhost:3000`

### Run Production Server
```bash
npm start
```

## 🌐 API Endpoints

### Public Routes

#### 1. Register User
```http
POST /api/user/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "SecurePass123!"
}
```
- Sends verification email
- Rate limited: 1 attempt per minute per IP/email

#### 2. Verify Email
```http
POST /api/user/verify/:token
```
- Verifies email using token from email link
- Creates user account in database

#### 3. Login User
```http
POST /api/user/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "SecurePass123!"
}
```
- Sends OTP to email
- Rate limited: 3 attempts per 15 minutes

#### 4. Verify OTP
```http
POST /api/user/verify
Content-Type: application/json

{
  "email": "john@example.com",
  "otp": "123456"
}
```
- Returns access token, refresh token, CSRF token in cookies
- Sets user session

### Protected Routes (Requires Authentication)

#### 5. Get User Profile
```http
GET /api/user/me
Cookie: accessToken=xxx
```
- Returns authenticated user's profile

#### 6. Logout User
```http
POST /api/user/logout
Cookie: accessToken=xxx; csrfToken=xxx
X-CSRF-Token: xxx
```
- Revokes refresh token and CSRF token
- Clears cookies

#### 7. Refresh CSRF Token
```http
POST /api/user/refresh-csrf
Cookie: accessToken=xxx
```
- Generates new CSRF token

### Token Management

#### 8. Refresh Access Token
```http
POST /api/user/refresh
Cookie: refreshToken=xxx
```
- Issues new access token using refresh token

### Admin Routes

#### 9. Admin Dashboard
```http
GET /api/user/admin
Cookie: accessToken=xxx
```
- Only accessible by users with `role: "admin"`

## 🔐 Authentication Flow

### Registration Flow
1. User submits registration form
2. Backend validates input with Zod
3. Check if user already exists
4. Hash password with bcrypt
5. Store temp data in Redis (5 min expiry)
6. Send verification email with token
7. User clicks link → verify token → create user in DB

### Login Flow
1. User submits email/password
2. Validate credentials
3. Generate 6-digit OTP
4. Store OTP in Redis (5 min expiry)
5. Send OTP via email
6. User enters OTP
7. Verify OTP → generate tokens → set cookies

### Token Refresh Flow
1. Access token expires (15 min)
2. Frontend sends refresh token
3. Backend validates refresh token
4. Issue new access token
5. Return in HTTP-only cookie

## 🔒 Security Implementation

### Password Security
- Hashed with bcrypt (10 salt rounds)
- Never stored or transmitted in plain text

### Token Security
- **Access Token**: 15 minutes expiry, stored in HTTP-only cookie
- **Refresh Token**: 7 days expiry, stored in HTTP-only cookie
- **CSRF Token**: 30 minutes expiry, stored in HTTP-only cookie
- Tokens revoked on logout (blacklisted in Redis)

### CSRF Protection
- CSRF token required for state-changing operations
- Token sent in cookie and verified from header
- Auto-refresh mechanism for expired tokens

### Rate Limiting
- Registration: 1 attempt per minute per IP/email
- Login: 3 attempts per 15 minutes per IP/email
- OTP: 5 attempts per 5 minutes

### Input Validation
- Zod schemas validate all inputs
- mongo-sanitize prevents NoSQL injection
- Email format validation
- Password strength requirements

## 📧 Email Templates

### Verification Email
- Subject: "Verify your email for Account"
- Contains verification link with token
- Link expires in 5 minutes

### OTP Email
- Subject: "Your OTP for Login"
- Contains 6-digit OTP
- OTP expires in 5 minutes

## 🗄️ Database Schemas

### User Model
```javascript
{
  name: String (required),
  email: String (required, unique),
  password: String (required, hashed),
  role: String (default: "user", enum: ["user", "admin"]),
  createdAt: Date,
  updatedAt: Date
}
```

## 📦 Dependencies

### Production
- `express` - Web framework
- `mongoose` - MongoDB ODM
- `redis` - Redis client
- `bcrypt` - Password hashing
- `jsonwebtoken` - JWT tokens
- `nodemailer` - Email sending
- `zod` - Schema validation
- `cookie-parser` - Parse cookies
- `cors` - CORS middleware
- `mongo-sanitize` - NoSQL injection prevention
- `dotenv` - Environment variables

### Development
- `nodemon` - Auto-restart server

## 📝 Available Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start with nodemon (auto-restart) |
| `npm start` | Start production server |

## 🔧 Middleware

### isAuth
- Verifies JWT access token
- Extracts user from token
- Attaches user to `req.user`

### authorizedAdmin
- Checks if user role is "admin"
- Must be used after `isAuth`

### verifyCSRFToken
- Validates CSRF token from header
- Prevents CSRF attacks

### TryCatch
- Wraps async route handlers
- Centralized error handling

## 🚨 Important Notes

1. **Redis Required** - Redis must be running for OTP, rate limiting, and token management
2. **Email Configuration** - Configure email service for verification and OTP
3. **Environment Variables** - All required env vars must be set
4. **CORS Setup** - Frontend URL must be whitelisted in CORS
5. **HTTPS in Production** - Use HTTPS in production for secure cookies
6. **MongoDB Indexes** - Email field is indexed for performance

## 🐛 Troubleshooting

### Common Issues

1. **MongoDB Connection Failed**
   - Check if MongoDB is running
   - Verify MONGO_URI in .env

2. **Redis Connection Failed**
   - Check if Redis server is running
   - Verify REDIS_URL in .env

3. **Email Not Sending**
   - Check email credentials
   - For Gmail: Enable "App Passwords"
   - Check spam folder

4. **Token Errors**
   - Verify JWT secrets in .env
   - Check token expiry times
   - Clear Redis cache if needed

5. **CORS Errors**
   - Add frontend URL to CORS whitelist
   - Ensure credentials are enabled

## 🔄 Redis Key Structure

| Key Pattern | Purpose | Expiry |
|-------------|---------|--------|
| `verify:{token}` | Email verification data | 5 min |
| `otp:{email}` | Login OTP | 5 min |
| `refresh-token:{userId}` | Active refresh token | 7 days |
| `csrf-token:{token}` | CSRF token validity | 30 min |
| `register-rate-limit-{ip}:{email}` | Registration rate limit | 1 min |
| `login-rate-limit-{ip}:{email}` | Login rate limit | 15 min |

## 📄 License

ISC

## 👤 Author

Your Name

---

**Note:** Make sure to configure all environment variables before running the server.