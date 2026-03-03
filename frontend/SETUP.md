# Setup Instructions

## Quick Start

1. **Install Dependencies**
   ```bash
   cd frontend
   npm install
   ```

2. **Configure Data Access**

   The frontend loads CSV files from the backend directory. You have two options:

   ### Option A: Copy CSV files to public folder (Recommended for development)
   
   Create symbolic links or copy the backend folders to the public directory:
   
   ```bash
   # From the frontend directory
   mkdir -p public/backend
   # Copy or symlink the backend folders
   cp -r ../backend public/backend
   ```
   
   Or on Windows PowerShell:
   ```powershell
   New-Item -ItemType Directory -Path public\backend -Force
   Copy-Item -Path ..\backend\* -Destination public\backend\ -Recurse
   ```

   ### Option B: Use Vite Proxy (Alternative)
   
   Update `vite.config.js` to add a proxy:
   ```js
   export default defineConfig({
     plugins: [react()],
     server: {
       port: 3000,
       open: true,
       proxy: {
         '/backend': {
           target: 'file://',
           changeOrigin: true
         }
       }
     }
   })
   ```

3. **Start Development Server**
   ```bash
   npm run dev
   ```

4. **Access the Application**
   
   Open your browser to `http://localhost:3000`

## Troubleshooting

### CSV Files Not Loading

If you see errors about CSV files not loading:

1. Check that the CSV files are accessible at the paths specified in the components
2. For Vite, ensure files are in the `public` directory or served via a proxy
3. Check browser console for CORS errors - you may need to serve files via HTTP server

### CORS Issues

If you encounter CORS errors when loading CSV files:

1. Use a local HTTP server instead of file:// protocol
2. Or copy CSV files to the `public` directory in the frontend folder
3. Or set up a backend API to serve the CSV data

### Large CSV Files

Some CSV files are large (600K+ rows). Loading may take a few seconds. The UI shows a loading state during data fetch.

## Production Deployment

For production:

1. Build the application: `npm run build`
2. The built files will be in the `dist` directory
3. Serve the `dist` directory with a web server (nginx, Apache, etc.)
4. Ensure CSV files are accessible or set up a backend API to serve data

## Alternative: Backend API

For better performance and scalability, consider:

1. Creating a backend API (Node.js, Python Flask, etc.) to serve data
2. Converting CSV loading to API calls
3. Implementing pagination for large datasets
4. Adding caching for better performance

