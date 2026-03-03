// Script to set up data files for development
// This creates symbolic links or copies backend folder to public directory

const fs = require('fs')
const path = require('path')

const backendPath = path.join(__dirname, '..', 'backend')
const publicBackendPath = path.join(__dirname, 'public', 'backend')

console.log('Setting up data files...')
console.log('Backend path:', backendPath)
console.log('Public backend path:', publicBackendPath)

// Create public directory if it doesn't exist
const publicDir = path.join(__dirname, 'public')
if (!fs.existsSync(publicDir)) {
  fs.mkdirSync(publicDir, { recursive: true })
}

// Check if backend folder exists
if (!fs.existsSync(backendPath)) {
  console.error('Error: Backend folder not found at', backendPath)
  console.error('Please ensure the backend folder exists in the parent directory')
  process.exit(1)
}

// Remove existing public/backend if it exists
if (fs.existsSync(publicBackendPath)) {
  console.log('Removing existing public/backend...')
  fs.rmSync(publicBackendPath, { recursive: true, force: true })
}

// Try to create symbolic link (works on Unix/Mac)
// On Windows, this will fall back to copying
try {
  fs.symlinkSync(backendPath, publicBackendPath, 'dir')
  console.log('✓ Created symbolic link to backend folder')
} catch (error) {
  // If symlink fails (e.g., on Windows without admin rights), copy instead
  console.log('Symbolic link failed, copying files instead...')
  console.log('This may take a moment for large files...')
  
  function copyRecursiveSync(src, dest) {
    const exists = fs.existsSync(src)
    const stats = exists && fs.statSync(src)
    const isDirectory = exists && stats.isDirectory()
    
    if (isDirectory) {
      if (!fs.existsSync(dest)) {
        fs.mkdirSync(dest, { recursive: true })
      }
      fs.readdirSync(src).forEach(childItemName => {
        copyRecursiveSync(
          path.join(src, childItemName),
          path.join(dest, childItemName)
        )
      })
    } else {
      fs.copyFileSync(src, dest)
    }
  }
  
  copyRecursiveSync(backendPath, publicBackendPath)
  console.log('✓ Copied backend folder to public directory')
}

console.log('✓ Data setup complete!')
console.log('You can now run: npm run dev')

