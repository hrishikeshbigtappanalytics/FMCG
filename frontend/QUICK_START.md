# Quick Start Guide

## Step 1: Install Dependencies

```bash
cd frontend
npm install
```

## Step 2: Set Up Data Files

The frontend needs access to the CSV files in the `backend` folder. Choose one method:

### Method 1: PowerShell Script (Windows - Recommended)

```powershell
.\setup.ps1
```

### Method 2: Manual Copy (All Platforms)

Create the public directory and copy the backend folder:

**Windows PowerShell:**
```powershell
New-Item -ItemType Directory -Path public\backend -Force
Copy-Item -Path ..\backend\* -Destination public\backend\ -Recurse
```

**Mac/Linux:**
```bash
mkdir -p public/backend
cp -r ../backend/* public/backend/
```

### Method 3: Symbolic Link (Mac/Linux)

```bash
mkdir -p public
ln -s ../backend public/backend
```

## Step 3: Start Development Server

```bash
npm run dev
```

The application will open automatically at `http://localhost:3000`

## Troubleshooting

### "Backend folder not found"
- Ensure you're running the setup from the `frontend` directory
- Check that `../backend` exists relative to the frontend folder

### CSV files not loading
- Verify files are in `frontend/public/backend/`
- Check browser console for errors
- Ensure file paths match exactly (case-sensitive on Linux/Mac)

### Port 3000 already in use
- Change the port in `vite.config.js` or kill the process using port 3000

## Next Steps

Once running, you'll see three tabs:
1. **Assortment Mix** - Product assortment optimization
2. **Churn Prediction** - Risk analysis
3. **Demand Forecast** - Forecasting dashboard

Each section is completely independent with its own data and filters!

