# MedConnect - Doctor Appointment Management

Stack: Node.js, Express.js, MongoDB (Mongoose), Vanilla JS, HTML, CSS.

## Quick Start

1. Install dependencies
```bash
npm install
```

2. Configure environment variables (create a `.env` file at project root):
```
PORT=4000
MONGO_URI=mongodb://localhost:27017/medconnect
JWT_SECRET=change_this_secret
EMAIL_HOST=smtp.ethereal.email
EMAIL_PORT=587
EMAIL_USER=your_user@ethereal.email
EMAIL_PASS=your_password
EMAIL_FROM="MedConnect <no-reply@medconnect.com>"
```

Tip: For testing emails use Ethereal. Create a test account and paste credentials.

3. Run the server
```bash
npm start
```
Visit `http://localhost:4000`.

## API Overview
- POST `/api/auth/register` (patient or doctor)
- POST `/api/auth/login`
- GET `/api/doctors/search?q=&specialization=&location=`
- GET `/api/doctors/me` (doctor)
- PUT `/api/doctors/me` (doctor)
- PUT `/api/doctors/me/slots` (doctor)
- POST `/api/appointments` (patient)
- GET `/api/appointments/me` (patient)
- GET `/api/appointments/doctor/me` (doctor)
- POST `/api/appointments/:id/status` (doctor approve/reject)
- POST `/api/appointments/:id/cancel` (patient)

## Frontend Pages
- `index.html`: search and navigate
- `login.html`, `register.html`
- `patient.html`: book, view, cancel
- `doctor.html`: profile, slots, approve/reject

## Notes
- JWT is stored client-side and sent via `Authorization: Bearer <token>`.
- Doctor entity is created automatically when a user registers with `role=doctor`.
- Appointment emailing uses Nodemailer; ensure SMTP variables are set.

## Scripts
- `npm start` - start server
- `npm run dev` - development with nodemon
