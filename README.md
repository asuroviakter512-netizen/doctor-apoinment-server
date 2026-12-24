
# MediCare – Doctor Appointment System (Backend)

MediCare is a Doctor Appointment System that allows patients to find doctors and book appointments. Doctors can manage appointments, while administrators can manage users, doctors, appointments, and payments.

## Live Backend

https://doctor-apoinment-server.onrender.com

## Frontend Website

https://doctor-apoinment-client1.vercel.app

## Technologies Used

- Node.js
- Express.js
- TypeScript
- MongoDB
- Mongoose
- JSON Web Token (JWT)
- Google OAuth
- SSLCommerz Sandbox Payment Gateway
- CORS

## Main Features

### Authentication
- User registration and login with email and password.
- Google login.
- JWT-based authentication.
- Protected API routes.
- Role-based authorization.

### User Roles
- Patient
- Doctor
- Admin

### Doctor Management
- View all available doctors.
- View doctor details.
- Create, update, and delete doctor profiles.
- Manage doctor availability and consultation information.

### Appointment Management
- Patients can book appointments.
- Patients can view their appointments.
- Patients can cancel appointments.
- Doctors can view and manage their appointments.
- Appointment status management.

### Payment Management
- SSLCommerz sandbox payment integration.
- Server-side payment validation.
- Payment status tracking.
- Admin can view payment records.

### Admin Management
- View dashboard statistics.
- View and manage users.
- Change user roles.
- Block user accounts.
- Manage doctors.
- View all appointments.
- View payment history.

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/asuroviakter512-netizen/doctor-apoinment-server.git
```

### 2. Go to the Project Folder

```bash
cd doctor-apoinment-server
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env` file in the server root directory.

Add the following variables with your own credentials:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_jwt_secret
CLIENT_URL=http://localhost:3000
SERVER_URL=http://localhost:5000
SSLCOMMERZ_STORE_ID=your_sandbox_store_id
SSLCOMMERZ_STORE_PASSWORD=your_sandbox_store_password
```

Never upload your `.env` file or secret credentials to GitHub.

### 5. Run the Development Server

```bash
npm run dev
```

Backend will run at:

http://localhost:5000

### 6. Build the Project

```bash
npm run build
```

## API Base URL

Local:

http://localhost:5000/api

Production:

https://doctor-apoinment-server.onrender.com/api

## Main API Routes

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/health | Server health check |
| POST | /api/auth/register | Register a patient |
| POST | /api/auth/login | User login |
| POST | /api/auth/google | Google login |
| GET | /api/auth/me | Get current user |
| GET | /api/doctors | Get all doctors |
| GET | /api/doctors/:id | Get doctor details |
| POST | /api/appointments | Book appointment |
| GET | /api/appointments/my | Patient appointments |
| GET | /api/appointments/doctor/my | Doctor appointments |
| POST | /api/payments/initiate | Initiate payment |
| GET | /api/admin/stats | Admin dashboard statistics |
| GET | /api/admin/users | Manage users |
| GET | /api/admin/appointments | Manage appointments |
| GET | /api/admin/payments | Manage payments |

Private API routes require a valid JWT Bearer token and appropriate role permissions.

## Authentication and Token Storage

The backend generates a JWT after successful login.

The frontend stores the authentication token in browser localStorage and sends it to protected backend APIs using the Authorization header:

`Authorization: Bearer <token>`

The backend verifies the token and checks the user's role before allowing access to protected resources.

## Payment Information

The project uses the SSLCommerz Sandbox Payment Gateway for testing.

Payment confirmation is performed through server-side gateway validation. An appointment is not marked as paid based only on a frontend response.

Real payment credentials are not included in this repository.

## Deployment

The backend is deployed using Render.

Live API:

https://doctor-apoinment-server.onrender.com/api/health

## GitHub Repository

https://github.com/asuroviakter512-netizen/doctor-apoinment-server

## Project Purpose

This project was developed as an academic assignment to demonstrate full-stack web development, authentication, role-based access control, database operations, appointment booking, and payment integration.
