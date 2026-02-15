# Frontend - Authentication System

React-based frontend application for user authentication with email verification and OTP login.

## 🚀 Tech Stack

- **React 19.2.0** - UI Library
- **Vite 7.2.4** - Build Tool & Dev Server
- **React Router DOM 7.13.0** - Client-side Routing
- **Axios 1.13.4** - HTTP Client
- **Tailwind CSS 4.1.18** - Styling
- **React Toastify 11.0.5** - Toast Notifications

## 📁 Project Structure

```
src/
├── pages/
│   ├── Home.jsx           # Home page
│   ├── Login.jsx          # Login with email/password
│   ├── Register.jsx       # User registration
│   ├── Verify.jsx         # Email verification page
│   ├── VerifyOtp.jsx      # OTP verification page
│   └── Dashboard.jsx      # Protected dashboard
├── context/
│   └── AppContext.jsx     # Global state management
├── apiIntercepter.js      # Axios interceptors for auth
├── App.jsx                # Main app component with routes
├── Loading.jsx            # Loading component
├── main.jsx              # Entry point
└── index.css             # Global styles
```

## 🔑 Key Features

### Authentication Flow
1. **Register** - User signs up with name, email, password
2. **Email Verification** - Email with verification link sent
3. **Login** - Login with email/password
4. **OTP Verification** - OTP sent via email for verification
5. **Protected Routes** - Dashboard accessible only to authenticated users

### Security Features
- **CSRF Token Protection** - Auto-refresh CSRF tokens
- **JWT Access & Refresh Tokens** - Stored in HTTP-only cookies
- **Axios Interceptors** - Auto token refresh on 401 errors
- **Protected Routes** - Automatic redirect for unauthorized users

## 🛠️ Installation & Setup

### Prerequisites
- Node.js (v18 or higher)
- Backend server running

### Install Dependencies
```bash
npm install
```

### Environment Variables
Create a `.env` file in the frontend root:
```env
VITE_API_URL=http://localhost:3000/api
```

### Run Development Server
```bash
npm run dev
```
Frontend will run on `http://localhost:5173`

### Build for Production
```bash
npm run build
```

### Preview Production Build
```bash
npm run preview
```

## 🔄 API Integration

### Axios Configuration
- Base URL configured in `apiIntercepter.js`
- Credentials included in all requests (`withCredentials: true`)
- Auto retry with token refresh on 401 errors
- CSRF token auto-refresh on expiry

### API Endpoints Used
- `POST /api/user/register` - User registration
- `POST /api/user/verify/:token` - Email verification
- `POST /api/user/login` - User login
- `POST /api/user/verify` - OTP verification
- `GET /api/user/me` - Get user profile
- `POST /api/user/refresh` - Refresh access token
- `POST /api/user/logout` - User logout
- `POST /api/user/refresh-csrf` - Refresh CSRF token

## 🎨 Styling

- **Tailwind CSS** - Utility-first CSS framework
- **Responsive Design** - Mobile-first approach
- **Toast Notifications** - User feedback for actions

## 🔐 Context API

`AppContext.jsx` manages:
- User authentication state (`isAuth`)
- User data (`user`)
- Loading states
- Auto-fetch user profile on mount
- Token refresh logic

## 📝 Available Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build |
| `npm run lint` | Run ESLint |

## 🌐 Routes

| Path | Component | Access |
|------|-----------|--------|
| `/` | Home | Public (redirects if authenticated) |
| `/login` | Login | Public (redirects if authenticated) |
| `/register` | Register | Public (redirects if authenticated) |
| `/verifyotp` | VerifyOtp | Public (redirects if authenticated) |
| `/token/:token` | Verify | Public (email verification) |
| `/dashboard` | Dashboard | Protected (requires authentication) |

## 🔧 Configuration Files

- `vite.config.js` - Vite configuration
- `eslint.config.js` - ESLint rules
- `index.html` - HTML template

## 📦 Dependencies

### Production
- `react` & `react-dom` - Core React libraries
- `react-router-dom` - Routing
- `axios` - HTTP requests
- `react-toastify` - Notifications
- `tailwindcss` - Styling

### Development
- `@vitejs/plugin-react` - React plugin for Vite
- `eslint` - Linting
- `vite` - Build tool

## 🚨 Important Notes

1. **Cookies Required** - HTTP-only cookies used for tokens
2. **CORS Enabled** - Backend must allow credentials
3. **Token Refresh** - Auto-refresh on 401 errors
4. **CSRF Protection** - CSRF token required for sensitive operations
5. **Protected Routes** - Auto-redirect based on auth state

## 🐛 Troubleshooting

### Common Issues

1. **CORS Errors**
   - Ensure backend CORS allows credentials
   - Check VITE_API_URL is correct

2. **Token Issues**
   - Clear browser cookies
   - Check backend token generation

3. **Build Errors**
   - Delete `node_modules` and reinstall
   - Clear Vite cache: `rm -rf node_modules/.vite`

## 📄 License

ISC

## 👤 Author

Your Name

---

**Note:** This frontend requires the backend server to be running for full functionality.