# SmartTech Electronics - Production Frontend Deployment Guide

This directory contains the production-ready React client SPA for SmartTech Electronics, built with Vite and Tailwind CSS.

## 🚀 How to Deploy on Netlify

1. **Push the code to GitHub:**
   - Make sure your repository contains this `/frontend` directory.

2. **Create a new Site on Netlify:**
   - Go to your [Netlify Dashboard](https://app.netlify.com/) and click **Add new site > Import from Git**.
   - Connect your GitHub repository.

3. **Configure the Build & Deploy Settings:**
   - **Base directory:** `frontend` (This tells Netlify to build inside the frontend folder)
   - **Build command:** `npm run build`
   - **Publish directory:** `frontend/dist` (Vite compiles all files into the `dist` folder)

4. **Hook it up to your Render Backend:**
   - Once your Render backend is deployed, copy its URL (e.g. `https://your-smarttech-backend.onrender.com`).
   - Open `/frontend/netlify.toml` in your editor or code.
   - Replace the backend URL in the proxy section:
     ```toml
     [[redirects]]
       from = "/api/*"
       to = "https://your-smarttech-backend.onrender.com/api/:splat" # <-- PASTE YOUR URL HERE
       status = 200
       force = true
     ```
   - Commit and push. Netlify will automatically rebuild and proxy all `/api/v1/...` requests cleanly, preventing CORS issues.
