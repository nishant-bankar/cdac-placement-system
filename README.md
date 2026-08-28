# CDAC Placement System (Campus Hiring Platform)

A full-stack campus placement management system built for CDAC. It allows students to manage profiles and apply for jobs, while admins can manage companies, applications, analytics, and placement activities.

---

## 🚀 Features

### Student
- Secure Login / Registration (JWT + bcrypt)
- Create & update student profile
- View available companies / job openings
- Apply for jobs and track application status
- View personal application history
- Receive notifications

### Admin
- Dashboard with placement analytics
- Manage Students (view, filter, update)
- Manage Companies (add, edit, delete)
- Manage Applications & Shortlisting
- View detailed analytics
- Send notifications
- Excel export of placement data
- Automatic cron job that opts-out pending applications after deadline

### Technical Features
- JWT Authentication & Role-Based Access Control
- File uploads (resume / documents) using Multer
- Email notifications (Nodemailer)
- Scheduled tasks with node-cron
- Excel generation with xlsx
- Clean REST API architecture

---

## 🛠️ Tech Stack

| Layer       | Technology                          |
|-------------|-------------------------------------|
| Frontend    | React 19, Tailwind CSS, React Router, Vite, Lucide Icons |
| Backend     | Node.js, Express.js 5               |
| Database    | MongoDB (Mongoose)                  |
| Auth        | JWT + bcryptjs                      |
| Others      | Multer, Nodemailer, node-cron, xlsx, Axios |

---

## 📁 Project Structure

```
campus_hiring/
├── backend/
│   ├── config/          # Database connection
│   ├── controllers/     # Business logic
│   ├── middleware/      # Auth middleware
│   ├── models/          # Mongoose models (User, Company, Application, etc.)
│   ├── routes/          # API routes
│   ├── services/        # Additional services
│   ├── uploads/         # Uploaded files
│   ├── server.js        # Entry point
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── api/         # Axios instance & API calls
    │   ├── components/  # Reusable components (Navbar, Sidebar, etc.)
    │   ├── context/     # Auth Context
    │   ├── pages/
    │   │   ├── admin/   # Admin Dashboard, Students, Companies, Applications...
    │   │   └── student/ # Student Dashboard, Profile, My Applications
    │   └── App.jsx
    └── package.json
```

---

## ⚙️ Setup & Installation

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)

### 1. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
FRONTEND_URL=http://localhost:5173
EMAIL_USER=your_email
EMAIL_PASS=your_email_app_password
```

```bash
npm run dev
```

Backend runs on: `http://localhost:5000`

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on: `http://localhost:5173`

---

## 🔐 User Roles

| Role    | Permissions                                      |
|---------|--------------------------------------------------|
| Student | Profile, Apply for jobs, Track applications      |
| Admin   | Full access – Students, Companies, Applications, Analytics, Notifications |

---

## 📡 Key API Endpoints

| Method | Endpoint                    | Description                     |
|--------|-----------------------------|---------------------------------|
| POST   | `/api/auth/register`        | Register new user               |
| POST   | `/api/auth/login`           | Login & get JWT                 |
| GET    | `/api/students`             | Get all students (Admin)        |
| GET    | `/api/companies`            | Get companies                   |
| POST   | `/api/companies`            | Add new company (Admin)         |
| POST   | `/api/applications`         | Apply for a job                 |
| GET    | `/api/applications`         | Get applications                |
| GET    | `/api/analytics`            | Placement analytics (Admin)     |
| GET    | `/api/notifications`        | Get notifications               |

---

## ⏰ Automated Task

A cron job runs every hour and automatically marks applications as `OptOut` if the confirmation deadline has passed and the student has not responded.

---

## 👨‍💻 Author

**Nishant Bankar**  
Full Stack Developer  
[GitHub](https://github.com/nishant-bankar) | [LinkedIn](https://linkedin.com/in/nishant-bankar)

---

## 📄 License

This project is for educational / portfolio purposes.
