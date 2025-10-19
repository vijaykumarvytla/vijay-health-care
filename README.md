# Healthcare Platform

**Digital Healthcare Management System with Role-Based Access Control**

Ruby on Rails 7.1.5 (Backend) | GraphQL | React 18 (Frontend) | JWT Authentication

---

## 🎉 Backend Status: ✅ RUNNING

Your backend API is **already running** at http://localhost:3000

- **GraphQL API:** http://localhost:3000/graphql
- **GraphiQL Interface:** http://localhost:3000/graphiql
- **Database:** SQLite with sample data loaded

---

## 🚀 FRONTEND SETUP (React + Apollo Client)

### Step 1: Create React Frontend

```bash
# Navigate to project root
cd /Users/laxmanvytla/healthcare-platform

# Create React app with Vite
npm create vite@latest frontend -- --template react-ts

# Navigate to frontend
cd frontend

# Install dependencies
npm install
```

### Step 2: Install GraphQL & Apollo Client

```bash
# Install Apollo Client for GraphQL
npm install @apollo/client graphql

# Install Material-UI for components
npm install @mui/material @emotion/react @emotion/styled @mui/icons-material

# Install React Router for navigation
npm install react-router-dom

# Install additional utilities
npm install axios date-fns
```

### Step 3: Create Environment Configuration

Create `.env` file in `frontend/` directory:

```bash
cat > .env << 'EOF'
VITE_API_URL=http://localhost:3000
VITE_GRAPHQL_ENDPOINT=http://localhost:3000/graphql
EOF
```

### Step 4: Set Up Apollo Client

Create `src/apollo-client.ts`:

```typescript
import { ApolloClient, InMemoryCache, createHttpLink, ApolloLink } from '@apollo/client';
import { setContext } from '@apollo/client/link/context';

const httpLink = createHttpLink({
  uri: import.meta.env.VITE_GRAPHQL_ENDPOINT || 'http://localhost:3000/graphql',
});

const authLink = setContext((_, { headers }) => {
  // Get token from localStorage
  const token = localStorage.getItem('auth_token');

  return {
    headers: {
      ...headers,
      authorization: token ? `Bearer ${token}` : "",
    }
  }
});

const client = new ApolloClient({
  link: authLink.concat(httpLink),
  cache: new InMemoryCache(),
  defaultOptions: {
    watchQuery: {
      fetchPolicy: 'cache-and-network',
    },
  },
});

export default client;
```

### Step 5: Create Authentication Service

Create `src/services/auth.service.ts`:

```typescript
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface User {
  id: number;
  email: string;
  role: string;
  fullName: string;
  canPrescribe?: boolean;
  canOrderLabTests?: boolean;
  canDispenseMedication?: boolean;
  canManageAppointments?: boolean;
  canCompleteLabTests?: boolean;
}

export interface AuthResponse {
  token: string;
  refresh_token: string;
  user: User;
}

class AuthService {
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const response = await fetch(`${API_URL}/api/v1/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(credentials),
    });

    if (!response.ok) {
      throw new Error('Login failed');
    }

    const data = await response.json();

    // Store token and user data
    localStorage.setItem('auth_token', data.token);
    localStorage.setItem('refresh_token', data.refresh_token);
    localStorage.setItem('user', JSON.stringify(data.user));

    return data;
  }

  async getCurrentUser(): Promise<User | null> {
    const token = localStorage.getItem('auth_token');
    if (!token) return null;

    const response = await fetch(`${API_URL}/api/v1/auth/me`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      this.logout();
      return null;
    }

    return await response.json();
  }

  logout(): void {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user');
  }

  getStoredUser(): User | null {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  }

  getToken(): string | null {
    return localStorage.getItem('auth_token');
  }

  isAuthenticated(): boolean {
    return !!this.getToken();
  }
}

export default new AuthService();
```

### Step 6: Create Login Component

Create `src/components/Login.tsx`:

```typescript
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Button,
  TextField,
  Typography,
  Container,
  Alert,
  Paper,
} from '@mui/material';
import authService from '../services/auth.service';

const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await authService.login({ email, password });
      navigate('/dashboard');
    } catch (err) {
      setError('Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="sm">
      <Box
        sx={{
          marginTop: 8,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <Paper elevation={3} sx={{ p: 4, width: '100%' }}>
          <Typography component="h1" variant="h4" align="center" gutterBottom>
            Healthcare Platform
          </Typography>
          <Typography variant="body2" align="center" color="text.secondary" sx={{ mb: 3 }}>
            Sign in to continue
          </Typography>

          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

          <form onSubmit={handleLogin}>
            <TextField
              margin="normal"
              required
              fullWidth
              label="Email Address"
              autoComplete="email"
              autoFocus
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <TextField
              margin="normal"
              required
              fullWidth
              label="Password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <Button
              type="submit"
              fullWidth
              variant="contained"
              sx={{ mt: 3, mb: 2 }}
              disabled={loading}
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </Button>
          </form>

          <Box sx={{ mt: 3 }}>
            <Typography variant="caption" color="text.secondary">
              Demo Accounts:
            </Typography>
            <Typography variant="caption" display="block">
              Doctor: doctor@healthcare.com / doctor123
            </Typography>
            <Typography variant="caption" display="block">
              Nurse: nurse@healthcare.com / nurse123
            </Typography>
            <Typography variant="caption" display="block">
              Admin: admin@healthcare.com / admin123
            </Typography>
          </Box>
        </Paper>
      </Box>
    </Container>
  );
};

export default Login;
```

### Step 7: Create Dashboard Component

Create `src/components/Dashboard.tsx`:

```typescript
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, gql } from '@apollo/client';
import {
  Box,
  Container,
  Typography,
  Button,
  Paper,
  Grid,
  Card,
  CardContent,
} from '@mui/material';
import authService from '../services/auth.service';

const GET_CURRENT_USER = gql`
  query GetCurrentUser {
    currentUser {
      id
      email
      role
      fullName
    }
  }
`;

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const { data, loading, error } = useQuery(GET_CURRENT_USER);

  const handleLogout = () => {
    authService.logout();
    navigate('/login');
  };

  if (loading) return <Typography>Loading...</Typography>;
  if (error) return <Typography>Error: {error.message}</Typography>;

  const user = data?.currentUser;

  return (
    <Container maxWidth="lg">
      <Box sx={{ mt: 4, mb: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
          <Typography variant="h4">
            Welcome, {user?.fullName}!
          </Typography>
          <Button variant="outlined" onClick={handleLogout}>
            Logout
          </Button>
        </Box>

        <Paper sx={{ p: 3, mb: 3 }}>
          <Typography variant="h6" gutterBottom>
            Your Profile
          </Typography>
          <Typography>Email: {user?.email}</Typography>
          <Typography>Role: {user?.role?.toUpperCase()}</Typography>
        </Paper>

        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6">Patients</Typography>
                <Typography variant="body2" color="text.secondary">
                  View and manage patient records
                </Typography>
                <Button variant="contained" sx={{ mt: 2 }}>
                  View Patients
                </Button>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6">Appointments</Typography>
                <Typography variant="body2" color="text.secondary">
                  Manage appointments and schedules
                </Typography>
                <Button variant="contained" sx={{ mt: 2 }}>
                  View Appointments
                </Button>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Box>
    </Container>
  );
};

export default Dashboard;
```

### Step 8: Update App.tsx

Replace `src/App.tsx`:

```typescript
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ApolloProvider } from '@apollo/client';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import apolloClient from './apollo-client';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import authService from './services/auth.service';

const theme = createTheme({
  palette: {
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#dc004e',
    },
  },
});

const PrivateRoute = ({ children }: { children: JSX.Element }) => {
  return authService.isAuthenticated() ? children : <Navigate to="/login" />;
};

function App() {
  return (
    <ApolloProvider client={apolloClient}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <Router>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route
              path="/dashboard"
              element={
                <PrivateRoute>
                  <Dashboard />
                </PrivateRoute>
              }
            />
            <Route path="/" element={<Navigate to="/dashboard" />} />
          </Routes>
        </Router>
      </ThemeProvider>
    </ApolloProvider>
  );
}

export default App;
```

### Step 9: Start the Frontend

```bash
# Make sure you're in the frontend directory
cd /Users/laxmanvytla/healthcare-platform/frontend

# Start the development server
npm run dev
```

**Frontend will be available at:** http://localhost:5173

---

## 🔐 LOGIN CREDENTIALS

| Role | Email | Password |
|------|-------|----------|
| **Doctor** | doctor@healthcare.com | doctor123 |
| **Nurse** | nurse@healthcare.com | nurse123 |
| **Admin** | admin@healthcare.com | admin123 |
| **Lab Tech** | labtech@healthcare.com | labtech123 |
| **Pharmacist** | pharmacist@healthcare.com | pharmacist123 |
| **Receptionist** | receptionist@healthcare.com | receptionist123 |

---

## 📊 AVAILABLE GRAPHQL QUERIES

Test these in GraphiQL (http://localhost:3000/graphiql):

### Get Current User
```graphql
query {
  currentUser {
    id
    email
    role
    fullName
  }
}
```

### Get All Patients
```graphql
query {
  patients {
    id
    firstName
    lastName
    email
    dateOfBirth
    phoneNumber
  }
}
```

### Get All Appointments
```graphql
query {
  appointments {
    id
    scheduledAt
    status
    durationMinutes
    patient {
      fullName
    }
    doctor {
      fullName
    }
  }
}
```

### Get Prescriptions
```graphql
query {
  prescriptions {
    id
    medicationName
    dosage
    frequency
    status
    patient {
      fullName
    }
  }
}
```

### Get Lab Tests
```graphql
query {
  labTests {
    id
    testType
    status
    orderedAt
    patient {
      fullName
    }
  }
}
```

---

## 🛠️ BACKEND API ENDPOINTS

Your backend is already running with these endpoints:

### Authentication (REST)
- `POST /api/v1/auth/login` - Login
- `GET /api/v1/auth/me` - Get current user
- `POST /api/v1/auth/refresh` - Refresh token

### GraphQL
- `POST /graphql` - GraphQL queries and mutations
- `GET /graphiql` - GraphQL playground (development only)

---

## 📁 PROJECT STRUCTURE

```
healthcare-platform/
├── README.md                  ← This file
├── COMPLETE_GUIDE.md          ← Detailed backend documentation
├── START_APP.sh               ← Start backend server
│
├── backend/                   ← Rails API (✅ Running on port 3000)
│   ├── app/
│   │   ├── controllers/       ← API controllers
│   │   ├── models/            ← Database models
│   │   ├── graphql/           ← GraphQL schema, queries, mutations
│   │   └── policies/          ← Authorization rules
│   ├── db/                    ← SQLite database with sample data
│   └── config/                ← Configuration files
│
└── frontend/                  ← React App (⚙️ To be created)
    ├── src/
    │   ├── components/        ← React components
    │   ├── services/          ← API services
    │   ├── apollo-client.ts   ← GraphQL client config
    │   └── App.tsx            ← Main app component
    ├── .env                   ← Environment variables
    └── package.json           ← Dependencies
```

---

## ⚙️ BACKEND SERVER MANAGEMENT

### Check Backend Status
```bash
curl http://localhost:3000
# Should return: "Healthcare Platform API"
```

### Stop Backend
```bash
lsof -ti:3000 | xargs kill -9
```

### Start Backend
```bash
cd /Users/laxmanvytla/healthcare-platform
bash START_APP.sh
```

---

## 🎯 QUICK START CHECKLIST

- [x] **Backend Running** - Port 3000 ✅
- [x] **Database Ready** - SQLite with sample data ✅
- [x] **GraphQL API** - Working ✅
- [ ] **Create Frontend** - Follow steps above
- [ ] **Install Dependencies** - npm install
- [ ] **Start Frontend** - npm run dev
- [ ] **Login** - Use demo credentials
- [ ] **Build Features** - Add components for your roles

---

## 🆘 TROUBLESHOOTING

### Frontend can't connect to backend
**Solution:** Make sure backend is running on port 3000
```bash
curl http://localhost:3000
```

### CORS errors
**Solution:** Backend is already configured for CORS. Check that you're using the correct URL:
- Frontend: http://localhost:5173
- Backend: http://localhost:3000

### "Missing token" error in GraphQL
**Solution:** Make sure you're logged in and the token is being sent in headers

### Frontend port already in use
**Solution:** Kill the process on port 5173
```bash
lsof -ti:5173 | xargs kill -9
```

---

## 📚 ADDITIONAL RESOURCES

- **Backend Documentation:** [COMPLETE_GUIDE.md](COMPLETE_GUIDE.md)
- **GraphQL Playground:** http://localhost:3000/graphiql
- **Backend API:** http://localhost:3000

---

## 🎉 YOU'RE READY TO BUILD!

1. **Backend is running** ✅
2. **Follow the frontend setup steps above**
3. **Start building your React components**
4. **Connect to GraphQL API with Apollo Client**

**Next Step:** Run the frontend setup commands and start coding! 🚀

---

**License:** MIT
