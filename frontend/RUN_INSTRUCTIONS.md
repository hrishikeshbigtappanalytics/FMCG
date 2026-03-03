# How to Run the Frontend

## Step-by-Step Instructions

### Step 1: Navigate to Frontend Directory

Open PowerShell or Command Prompt and navigate to the frontend folder:

```powershell
cd "D:\OneDrive - BIGTAPP PTE LTD\FMCG\frontend"
```

### Step 2: Install Dependencies

Install all required packages:

```powershell
npm install
```

This will install React, Vite, Recharts, and other dependencies. Wait for it to complete (may take 1-2 minutes).

### Step 3: Set Up Data Files

The frontend needs access to CSV files. Copy the backend folder to the public directory:

**Option A: Use PowerShell Script (Easiest)**
```powershell
.\setup.ps1
```

**Option B: Manual Copy**
```powershell
New-Item -ItemType Directory -Path public\backend -Force
Copy-Item -Path ..\backend\* -Destination public\backend\ -Recurse
```

This copies all CSV files from the backend folder so the frontend can access them.

### Step 4: Start the Development Server

```powershell
npm run dev
```

The server will start and your browser should automatically open to `http://localhost:3000`

If it doesn't open automatically, manually navigate to: **http://localhost:3000**

### Step 5: Use the Application

You'll see three tabs at the top:
- **Assortment Mix** - Product assortment optimization
- **Churn Prediction** - Risk analysis  
- **Demand Forecast** - Forecasting dashboard

Click between tabs to switch between dashboards!

## Troubleshooting

### "npm is not recognized"
- Install Node.js from https://nodejs.org/ (LTS version recommended)
- Restart your terminal after installation

### "Port 3000 already in use"
- Close any other applications using port 3000
- Or change the port in `vite.config.js`

### CSV files not loading
- Make sure Step 3 completed successfully
- Check that `frontend/public/backend` folder exists and contains the CSV files
- Check browser console (F12) for any error messages

### "Cannot find module" errors
- Run `npm install` again
- Delete `node_modules` folder and `package-lock.json`, then run `npm install`

## Quick Command Summary

```powershell
# 1. Navigate to frontend
cd "D:\OneDrive - BIGTAPP PTE LTD\FMCG\frontend"

# 2. Install dependencies
npm install

# 3. Set up data files
.\setup.ps1

# 4. Start server
npm run dev
```

That's it! The application should now be running! 🚀

