# Step-by-Step Setup Guide

## Quick Start (Windows)

### Step 1: Install Dependencies

#### Backend:
```powershell
cd Backend
npm install
```

#### Frontend:
```powershell
cd Frontend
npm install
```

### Step 2: Setup MongoDB

**Option A: Local MongoDB**
1. Install MongoDB from https://www.mongodb.com/try/download/community
2. Start MongoDB service
3. Use connection string: `mongodb://localhost:27017/certificate-verification`

**Option B: MongoDB Atlas (Cloud)**
1. Create account at https://www.mongodb.com/cloud/atlas
2. Create a free cluster
3. Get connection string
4. Replace username and password in connection string

### Step 3: Configure Backend

1. Create `.env` file in `Backend` folder:
```env
MONGODB_URI=mongodb://localhost:27017/certificate-verification
JWT_SECRET=my-super-secret-jwt-key-12345
JWT_EXPIRE=7d
PORT=5000
NODE_ENV=development
```

2. Create `uploads` folder in `Backend` directory:
```powershell
mkdir Backend\uploads
```

### Step 4: Configure Frontend (Optional)

Create `.env` file in `Frontend` folder:
```env
VITE_API_URL=http://localhost:5000/api
```

### Step 5: Run the Application

**Terminal 1 - Backend:**
```powershell
cd Backend
npm start
```
Backend will run on http://localhost:5000

**Terminal 2 - Frontend:**
```powershell
cd Frontend
npm run dev
```
Frontend will run on http://localhost:3000

### Step 6: Test the Application

1. **Register Admin:**
   - Go to http://localhost:3000/register
   - Fill in name, email, password
   - Click Register

2. **Login:**
   - Go to http://localhost:3000/login
   - Enter credentials
   - Click Login

3. **Upload Certificates:**
   - Go to Admin Dashboard
   - Click "Upload Certificates"
   - Upload Excel file (see Excel format below)

4. **Verify Certificate:**
   - Go to http://localhost:3000/verify
   - Enter Certificate ID
   - View and download certificate

## Excel File Format

Create an Excel file with these columns:

| certificateId | studentName | email | internshipDomain | startDate | endDate |
|---------------|-------------|-------|------------------|-----------|---------|
| CERT-001 | John Doe | john@example.com | Web Development | 2024-01-01 | 2024-03-31 |
| CERT-002 | Jane Smith | jane@example.com | Data Science | 2024-02-01 | 2024-04-30 |

**Important:**
- First row should be column headers
- Dates should be in YYYY-MM-DD format
- certificateId must be unique
- All fields are required

## Troubleshooting

### Backend Issues:

1. **MongoDB Connection Error:**
   - Check if MongoDB is running
   - Verify MONGODB_URI in .env file
   - Check firewall settings

2. **Port Already in Use:**
   - Change PORT in .env file
   - Or kill process using port 5000

3. **Module Not Found:**
   - Delete `node_modules` folder
   - Run `npm install` again

### Frontend Issues:

1. **Cannot Connect to Backend:**
   - Ensure backend is running on port 5000
   - Check VITE_API_URL in .env
   - Check CORS settings

2. **Build Errors:**
   - Clear node_modules and reinstall
   - Check Node.js version (should be 14+)

## Development Commands

### Backend:
- `npm start` - Start server
- `npm run dev` - Start with nodemon (auto-reload)

### Frontend:
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build

## Production Deployment

1. Build frontend:
```powershell
cd Frontend
npm run build
```

2. Set NODE_ENV=production in backend .env

3. The backend will serve the frontend automatically

## Need Help?

- Check README.md for detailed documentation
- Verify all environment variables are set correctly
- Check console for error messages
- Ensure MongoDB is running and accessible

