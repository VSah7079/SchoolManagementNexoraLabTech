# School Management System Backend

This is the layered backend REST API server built using Node.js, Express, and Mongoose (MongoDB) to power the School Management Platform (Director Panel).

## Prerequisites
- **Node.js**: Version 18.x or above.
- **MongoDB**: Active local instance running on `mongodb://localhost:27017` (or updated URI in `.env`).

## Setup & Run

1. **Install Dependencies**:
   ```bash
   cd school-management-system-backend
   npm install
   ```

2. **Environment Configuration**:
   The `.env` file is initialized at the root of the backend folder:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/smnexora
   JWT_ACCESS_SECRET=super_access_token_secret_key_abc_123_xyz
   JWT_REFRESH_SECRET=super_refresh_token_secret_key_abc_123_xyz
   FRONTEND_URL=http://localhost:5173
   ```

For production, copy `.env.example` to `.env` and configure Razorpay, WhatsApp
Cloud API, S3, and SMTP email delivery. Teacher registration requires working
SMTP settings because generated website/app credentials are sent by email.
Never use the example JWT values in a deployed environment.

3. **Start Development Server**:
   ```bash
   npm run dev
   ```
   The backend server will launch on port `5000` with active request reloading (nodemon).

## Key API Endpoints
All routes are prefixed with `/api/v1`.

### 1. Authentication (`/auth`)
- `POST /auth/setup-institution`: Initialize a new school and director admin account.
- `POST /auth/login`: Authenticate and obtain JWT access token.
- `POST /auth/forgot-password` & `POST /auth/reset-password`: Reset flows.

### 2. Students (`/students`)
- `GET /students`: Fetch all students.
- `POST /students`: Enroll a student.
- `PATCH /students/:studentId/status`: Update status.
- `GET /students/:studentId/attendance`: Get student attendance history.
- `POST /students/:studentId/attendance`: Mark attendance.

### 3. Teachers (`/teachers`)
- `GET /teachers`: Fetch all teachers.
- `POST /teachers`: Register a teacher.
- `PATCH /teachers/:teacherId/status`: Change teacher status.
- `GET /teachers/leaves` & `POST /teachers/leaves`: Manage leaves.

### 4. Finance (`/finance`)
- `GET /finance/fees`: Dues summary.
- `POST /finance/fees`: Issue new dues.
- `POST /finance/payments`: Process payments.
- `POST /finance/payments/order`: Create a Razorpay order for a fee.
- `POST /finance/payments/verify`: Verify and record a Razorpay payment.
- `GET /finance/expenses` & `POST /finance/expenses`: Operational outgoings.

### 5. Admissions (`/admissions`)
- `GET /admissions`: CRM inquiries pipeline.
- `POST /admissions/convert`: Approve and convert application to Student.

### 6. Student academics (`/academics`)
- `GET /academics/submissions/me`: Get the authenticated student's homework and assignment submissions.

### 7. Library (`/library`)
- `GET /library/books`: List the school's book catalog.
- `POST /library/books`: Add a book (director, principal, admin, or teacher).
- `GET /library/loans`: Students see their own loans; staff can review school loans.
- `POST /library/loans`: Request a book (student).
- `PATCH /library/loans/:id`: Issue or return a book (staff); inventory is updated.

### 8. Transport (`/transport`)
- `GET /transport/me`: Get the authenticated student's transport assignment.
- `GET /transport/assignments`: List assignments (staff).
- `POST /transport/assignments`: Assign a student to a route (staff).
- `PATCH /transport/assignments/:id`: Update route or manually advance bus status/ETA (staff).

Library and transport records are scoped to the authenticated school. Bus status
updates are manual; these endpoints do not provide GPS tracking.
