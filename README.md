# Certificate Verification System (MERN Stack)

A complete web-based application for issuing, managing, verifying, and downloading internship certificates. This system eliminates manual verification and helps prevent fake or duplicate certificates.

## Features

- **Admin Features:**
  - Secure login and registration
  - Upload bulk student certificate data via Excel files
  - View dashboard with statistics
  - Manage certificates
  - Generate certificates automatically

- **Student Features:**
  - Search certificates using unique Certificate ID
  - View certificate details
  - Download certificates in PDF format

## Technology Stack

- **Frontend:** React.js, Material-UI, Redux Toolkit, React Router
- **Backend:** Node.js, Express.js
- **Database:** MongoDB
- **Authentication:** JWT, bcrypt
- **File Handling:** Multer, XLSX
- **PDF Generation:** PDFKit

## Project Structure

```
certificate-verification-system/
├── Backend/
│   ├── controllers/
│   │   ├── adminController.js
│   │   ├── authController.js
│   │   └── certificateController.js
│   ├── models/
│   │   ├── Admin.js
│   │   └── Certificate.js
│   ├── routes/
│   │   ├── admin.js
│   │   ├── auth.js
│   │   └── certificates.js
│   ├── server.js
│   └── package.json
├── Frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── features/
│   │   ├── hooks/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── store/
│   │   ├── styles/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
└── README.md
```

## Setup Instructions

### Prerequisites

- Node.js (v14 or higher)
- MongoDB (local or MongoDB Atlas)
- npm or yarn

### Backend Setup

1. Navigate to the Backend directory:
```bash
cd Backend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the Backend directory:
```env
MONGODB_URI=mongodb://localhost:27017/certificate-verification
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRE=7d
PORT=5000
NODE_ENV=development
```

4. Create the `uploads` directory (for Excel file uploads):
```bash
mkdir uploads
```

5. Start the backend server:
```bash
npm start
# Or for development with auto-reload:
npm run dev
```

The backend will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to the Frontend directory:
```bash
cd Frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the Frontend directory (optional):
```env
VITE_API_URL=http://localhost:5000/api
```

4. Start the development server:
```bash
npm run dev
```

The frontend will run on `http://localhost:3000`

## Excel File Format

When uploading certificates via Excel, ensure your file has the following columns:

- `certificateId` - Unique certificate ID (e.g., CERT-2024-001)
- `studentName` - Full name of the student
- `email` - Student's email address
- `internshipDomain` - Domain of internship (e.g., Web Development, Data Science)
- `startDate` - Start date (format: YYYY-MM-DD)
- `endDate` - End date (format: YYYY-MM-DD)

Example Excel structure:
| certificateId | studentName | email | internshipDomain | startDate | endDate |
|---------------|--------------|-------|------------------|-----------|---------|
| CERT-2024-001 | John Doe | john@example.com | Web Development | 2024-01-01 | 2024-03-31 |

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new admin
- `POST /api/auth/login` - Admin login

### Certificates (Public)
- `GET /api/certificates/:id` - Get certificate by ID
- `GET /api/certificates/:id/download` - Download certificate PDF

### Certificates (Protected - Admin)
- `GET /api/certificates` - Get all certificates
- `POST /api/certificates` - Create single certificate
- `POST /api/certificates/upload` - Upload certificates via Excel
- `PATCH /api/certificates/:id/verify` - Verify certificate

### Admin (Protected)
- `GET /api/admin/stats` - Get dashboard statistics
- `GET /api/admin/profile` - Get admin profile
- `PATCH /api/admin/profile` - Update admin profile
- `PATCH /api/admin/update-password` - Update password

## Usage

1. **Admin Registration/Login:**
   - Navigate to `/register` to create an admin account
   - Or login at `/login` if you already have an account

2. **Upload Certificates:**
   - Login as admin
   - Go to Admin Dashboard
   - Click "Upload Certificates"
   - Select an Excel file with certificate data
   - Click "Upload"

3. **Verify Certificate (Student):**
   - Navigate to `/verify` (public route)
   - Enter the Certificate ID
   - Click "Verify Certificate"
   - View certificate details and download PDF

## Development

### Backend Development
- Uses Express.js for RESTful API
- MongoDB with Mongoose for database
- JWT for authentication
- Multer for file uploads
- PDFKit for PDF generation

### Frontend Development
- React with functional components and hooks
- Redux Toolkit for state management
- Material-UI for components
- React Router for navigation
- RTK Query for API calls

## Production Deployment

1. Build the frontend:
```bash
cd Frontend
npm run build
```

2. Set `NODE_ENV=production` in backend `.env`

3. The backend will serve the frontend build files automatically

## Security Features

- Password encryption using bcrypt
- JWT token-based authentication
- Protected routes for admin functions
- Input validation and sanitization
- File upload validation

## Future Enhancements

- QR code-based certificate verification
- Email delivery of certificates
- Blockchain-based certificate validation
- Multi-organization support
- Advanced search and filtering

## License

ISC

## Support

For issues or questions, please create an issue in the repository.

