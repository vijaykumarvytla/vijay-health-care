# Healthcare Platform - Docker Setup

This guide explains how to run the Healthcare Platform using Docker and Docker Compose.

## Prerequisites

- Docker Desktop (version 20.10 or later)
- Docker Compose (version 2.0 or later)

## Quick Start

### 1. Build and Start All Services

```bash
docker-compose up --build
```

This will:
- Build the backend (Rails) and frontend (React) containers
- Create and migrate the database
- Seed the database with initial data
- Start both services

### 2. Access the Application

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3000
- **GraphQL Playground**: http://localhost:3000/graphql

## Docker Commands

### Start Services (Detached Mode)

```bash
docker-compose up -d
```

### Stop Services

```bash
docker-compose down
```

### Stop Services and Remove Volumes

```bash
docker-compose down -v
```

### View Logs

```bash
# All services
docker-compose logs -f

# Backend only
docker-compose logs -f backend

# Frontend only
docker-compose logs -f frontend
```

### Rebuild Containers

```bash
docker-compose up --build
```

### Run Commands in Containers

```bash
# Rails console
docker-compose exec backend bundle exec rails console

# Database migrations
docker-compose exec backend bundle exec rake db:migrate

# Seed database
docker-compose exec backend bundle exec rake db:seed

# Install npm packages
docker-compose exec frontend npm install <package-name>

# Run Rails commands
docker-compose exec backend bundle exec rails <command>
```

### Access Container Shell

```bash
# Backend shell
docker-compose exec backend sh

# Frontend shell
docker-compose exec frontend sh
```

## Architecture

### Services

1. **backend** - Rails 7.1.5 API
   - Port: 3000
   - Database: SQLite3
   - GraphQL API endpoint: `/graphql`

2. **frontend** - React 18 + TypeScript + Vite
   - Port: 5173
   - Hot Module Replacement (HMR) enabled
   - Connects to backend at `http://localhost:3000`

### Volumes

- `bundle_cache` - Ruby gems cache (persists across rebuilds)
- `sqlite_data` - SQLite database files (persists data)
- `./backend:/app` - Backend code mount (hot reload)
- `./frontend:/app` - Frontend code mount (hot reload)

## Environment Variables

### Backend (.env in backend/)

```env
RAILS_ENV=development
DATABASE_URL=sqlite3:db/development.sqlite3
```

### Frontend (.env in frontend/)

```env
VITE_API_URL=http://localhost:3000
VITE_GRAPHQL_ENDPOINT=http://localhost:3000/graphql
```

## Health Checks

Both services include health checks:

- **Backend**: Checks if Rails server responds at `/health`
- **Frontend**: Checks if Vite server is running on port 5173

The frontend waits for the backend to be healthy before starting.

## Development Workflow

### Making Code Changes

1. **Backend**: Edit files in `./backend`
   - Changes automatically reload (in development mode)

2. **Frontend**: Edit files in `./frontend`
   - Vite HMR automatically updates the browser

### Database Changes

```bash
# Create migration
docker-compose exec backend bundle exec rails generate migration MigrationName

# Run migrations
docker-compose exec backend bundle exec rake db:migrate

# Rollback
docker-compose exec backend bundle exec rake db:rollback

# Reset database (⚠️ destroys all data)
docker-compose exec backend bundle exec rake db:drop db:create db:migrate db:seed
```

### Installing Dependencies

```bash
# Backend - Add gem to Gemfile, then:
docker-compose exec backend bundle install
docker-compose restart backend

# Frontend - Install npm package:
docker-compose exec frontend npm install <package>
docker-compose restart frontend
```

## Troubleshooting

### Port Already in Use

If ports 3000 or 5173 are in use:

```bash
# Find and kill process on port 3000
lsof -ti:3000 | xargs kill -9

# Find and kill process on port 5173
lsof -ti:5173 | xargs kill -9
```

Or edit `docker-compose.yml` to use different ports.

### Database Issues

```bash
# Reset database
docker-compose exec backend bundle exec rake db:drop db:create db:migrate db:seed

# Or remove volumes and restart
docker-compose down -v
docker-compose up --build
```

### Container Won't Start

```bash
# View logs
docker-compose logs backend
docker-compose logs frontend

# Rebuild from scratch
docker-compose down -v
docker-compose build --no-cache
docker-compose up
```

### Frontend Can't Connect to Backend

1. Check backend is healthy: `docker-compose ps`
2. Verify backend logs: `docker-compose logs backend`
3. Check environment variables in frontend service
4. Ensure CORS is configured in backend

### Permission Issues

```bash
# Fix file permissions
sudo chown -R $USER:$USER ./backend ./frontend
```

## Production Deployment

For production, you'll want to:

1. Use PostgreSQL instead of SQLite
2. Build optimized frontend assets
3. Use environment-specific configs
4. Set proper secrets and environment variables
5. Use a reverse proxy (nginx)

See `docker-compose.prod.yml` (if available) for production configuration.

## Useful Commands Cheat Sheet

```bash
# Start
docker-compose up -d

# Stop
docker-compose down

# Rebuild
docker-compose up --build

# Logs
docker-compose logs -f

# Shell access
docker-compose exec backend sh
docker-compose exec frontend sh

# Rails console
docker-compose exec backend bundle exec rails console

# Database reset
docker-compose exec backend bundle exec rake db:reset

# Clean everything
docker-compose down -v
docker system prune -a

# Check running containers
docker-compose ps

# Check resource usage
docker stats
```

## Default Login Credentials

After seeding the database, you can log in with:

- **Admin**: `admin@healthcare.com` / (check seed file)
- **Doctor**: `doctor@healthcare.com` / (check seed file)
- **Nurse**: `nurse@healthcare.com` / (check seed file)
- **Pharmacist**: `pharmacist@healthcare.com` / (check seed file)

Check `backend/db/seeds.rb` for exact credentials.

## Support

For issues or questions:
1. Check the logs: `docker-compose logs -f`
2. Verify containers are running: `docker-compose ps`
3. Check the main README.md for application-specific help
