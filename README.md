# Seat Management System - Complete Package

A full-stack event seat booking system with PostgreSQL database, Node.js backend, and React frontend.

## 🎫 Features

- **150 Seats** - 10 rows × 15 seats with different pricing tiers
- **Real-time Booking** - Live seat availability updates
- **Seat Locking** - Temporary 10-minute seat reservations
- **User Management** - Complete user registration system
- **Payment Simulation** - Booking confirmation system
- **Database Transactions** - ACID compliant booking process
- **Visual Seat Map** - Interactive seat selection
- **Responsive Design** - Works on all devices

## 🏗️ Architecture

- **Database**: PostgreSQL with proper schema
- **Backend**: Node.js + Express API
- **Frontend**: React with interactive seat map
- **Storage**: Transaction-safe booking system

## 📁 Project Structure

```
seat-management-complete/
├── README.md               # This file
├── schema.sql             # Database schema
├── sample_data.sql        # Sample data (150 seats)
├── queries.sql            # Useful SQL queries
├── setup_instructions.md  # Database setup guide
└── backend/
    ├── package.json       # Backend dependencies
    ├── .env               # Environment config
    ├── README.md          # Backend documentation
    └── src/
        ├── server.js      # Express server
        ├── config/
        │   └── database.js # PostgreSQL connection
        ├── models/
        │   ├── Seat.js    # Seat operations
        │   └── Booking.js # Booking operations
        └── routes/
            ├── seats.js   # Seat API endpoints
            └── bookings.js # Booking API endpoints
```

## 🚀 Quick Start

### 1. Database Setup
```bash
# Install PostgreSQL
# Create database: seat_management
psql -d seat_management -f schema.sql
psql -d seat_management -f sample_data.sql
```

### 2. Backend Setup
```bash
cd backend
npm install
npm run dev  # Starts on http://localhost:3000
```

### 3. Test API
```bash
curl http://localhost:3000/api/seats/available
```

## 🎯 API Endpoints

- `GET /api/seats` - Get all seats with status
- `GET /api/seats/available` - Get only available seats
- `POST /api/seats/lock` - Lock seats temporarily
- `POST /api/bookings` - Create booking
- `GET /api/bookings/:id` - Get booking details

## 💾 Database Schema

- **seats** - 150 seats with pricing tiers
- **users** - User management
- **bookings** - Booking records
- **booking_seats** - Seat-booking relationships
- **seat_locks** - Temporary seat reservations

## 🎨 Pricing Tiers

- **Premium** (Rows A-B): $150
- **Standard** (Rows C-F): $100
- **Economy** (Rows G-J): $75

## 🔧 Features

- **Automatic Cleanup** - Expired locks removed every 5 minutes
- **Transaction Safety** - Database ensures booking consistency
- **Error Handling** - Comprehensive error responses
- **Health Monitoring** - Database connection health checks

---

**Perfect for event management and seat booking systems! 🎪**