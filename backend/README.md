# Seat Management API

Node.js + Express API for event seat booking system.

## Setup

1. **Install dependencies:**
```bash
cd backend
npm install
```

2. **Configure environment:**
   - Copy `.env` file and update database credentials
   - Make sure PostgreSQL is running with the seat_management database

3. **Start the server:**
```bash
# Development mode (with auto-reload)
npm run dev

# Production mode
npm start
```

## API Endpoints

### Health Check
- `GET /health` - Check API and database status

### Seats
- `GET /api/seats` - Get all seats with status and availability
- `GET /api/seats/available` - Get only available seats
- `POST /api/seats/lock` - Lock seats temporarily

### Bookings
- `GET /api/bookings` - Get all bookings
- `GET /api/bookings/:id` - Get specific booking details
- `POST /api/bookings` - Create a new booking

## Usage Examples

### 1. Get All Seats
```bash
curl http://localhost:3000/api/seats
```

### 2. Lock Seats
```bash
curl -X POST http://localhost:3000/api/seats/lock \
  -H "Content-Type: application/json" \
  -d '{
    "seatIds": [1, 2, 3],
    "userSession": "user_session_123"
  }'
```

### 3. Create Booking
```bash
curl -X POST http://localhost:3000/api/bookings \
  -H "Content-Type: application/json" \
  -d '{
    "userId": 1,
    "seatIds": [1, 2, 3],
    "userSession": "user_session_123"
  }'
```

## Features

- **Seat Locking**: Temporary 10-minute locks during booking process
- **Automatic Cleanup**: Expired locks cleaned every 5 minutes
- **Transaction Safety**: Database transactions ensure data consistency
- **Error Handling**: Comprehensive error responses
- **Health Monitoring**: Database connection health checks

## Database Connection

The API connects to PostgreSQL using connection pooling for optimal performance. Make sure your database credentials in `.env` are correct.