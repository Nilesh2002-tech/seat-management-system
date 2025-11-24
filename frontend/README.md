# Seat Management Frontend

React application for event seat booking with visual seat map.

## Features

- 🎭 Visual seat map (150 seats in 10 rows)
- 🎨 Color-coded seat status (Available, Selected, Locked, Booked)
- 📱 Responsive design for mobile and desktop
- 💳 Booking form with user details
- 🔄 Real-time seat availability updates
- 💰 Dynamic pricing display

## Setup

1. **Install dependencies:**
```bash
cd frontend
npm install
```

2. **Start the development server:**
```bash
npm start
```

3. **Make sure backend is running:**
   - Backend should be running on `http://localhost:3000`
   - Frontend will run on `http://localhost:3001`

## Usage

1. **Select Seats**: Click on available (green) seats to select them
2. **View Selection**: Selected seats appear in blue and show in the booking form
3. **Enter Details**: Fill in your name, email, and phone number
4. **Complete Booking**: Click "Book Seats" to confirm your reservation

## Seat Categories

- **Premium** (Rows A-B): $150 - Thick borders
- **Standard** (Rows C-F): $100 - Normal borders  
- **Economy** (Rows G-J): $75 - Dashed borders

## Seat Status Colors

- 🟢 **Green**: Available seats
- 🔵 **Blue**: Your selected seats
- 🟠 **Orange**: Temporarily locked by other users
- 🔴 **Red**: Already booked seats

## Components

- `SeatMap`: Visual seat layout with click interactions
- `BookingForm`: User details form and booking confirmation
- `ApiService`: Backend API communication

## API Integration

The frontend connects to the Node.js backend API:
- `GET /api/seats` - Load seat availability
- `POST /api/seats/lock` - Lock selected seats
- `POST /api/bookings` - Confirm booking