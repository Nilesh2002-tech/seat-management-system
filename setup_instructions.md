# PostgreSQL Setup Instructions

## 1. Install PostgreSQL

### macOS (using Homebrew):
```bash
brew install postgresql
brew services start postgresql
```

### Ubuntu/Debian:
```bash
sudo apt update
sudo apt install postgresql postgresql-contrib
sudo systemctl start postgresql
sudo systemctl enable postgresql
```

### Windows:
Download and install from: https://www.postgresql.org/download/windows/

## 2. Create Database and User

```bash
# Connect to PostgreSQL as superuser
sudo -u postgres psql

# Or on macOS/Windows:
psql postgres
```

```sql
-- Create database
CREATE DATABASE seat_management;

-- Create user (optional)
CREATE USER seat_admin WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE seat_management TO seat_admin;

-- Exit
\q
```

## 3. Run Schema and Sample Data

```bash
# Connect to your database
psql -d seat_management

# Or with custom user:
psql -U seat_admin -d seat_management -h localhost
```

```sql
-- Run the schema file
\i schema.sql

-- Run the sample data
\i sample_data.sql

-- Verify setup
SELECT COUNT(*) FROM seats;  -- Should return 150
SELECT * FROM seats WHERE status = 'booked';  -- Should show 4 booked seats
```

## 4. Useful Queries

```sql
-- Check seat availability by category
SELECT category, COUNT(*) as total, 
       SUM(CASE WHEN status = 'available' THEN 1 ELSE 0 END) as available
FROM seats GROUP BY category;

-- View all bookings with user details
SELECT b.booking_reference, u.name, u.email, b.total_amount, b.status
FROM bookings b JOIN users u ON b.user_id = u.id;

-- Clean expired locks (run periodically)
SELECT clean_expired_locks();
```

## 5. Connection Details

- **Host**: localhost
- **Port**: 5432 (default)
- **Database**: seat_management
- **Username**: seat_admin (or postgres)
- **Password**: your_password

## Next Steps

Your database is ready! You can now:
1. Build the backend API to interact with these tables
2. Implement seat locking mechanism
3. Add real-time updates with WebSocket
4. Create the frontend seat map visualization