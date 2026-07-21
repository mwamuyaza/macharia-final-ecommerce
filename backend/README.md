# SmartTech Electronics - Production Backend Deployment Guide

This directory contains the production-ready Node.js + Express backend for SmartTech Electronics, built with TypeScript and configured to connect directly to MongoDB Atlas.

## 🚀 How to Deploy on Render

1. **Push the code to GitHub:**
   - Make sure your repository contains this `/backend` directory.

2. **Create a new Web Service on Render:**
   - Go to your [Render Dashboard](https://dashboard.render.com/) and click **New > Web Service**.
   - Connect your GitHub repository.

3. **Configure the Web Service Settings:**
   - **Name:** `smarttech-backend`
   - **Root Directory:** `backend` (This is crucial, as it tells Render to build inside the backend folder)
   - **Runtime:** `Node`
   - **Build Command:** `npm install && npm run build`
   - **Start Command:** `npm run start`

4. **Configure Environment Variables:**
   Add these environment variables under the "Environment" tab:
   - `MONGODB_URI`: Your MongoDB Atlas Connection String (see below).
   -
---

## 🍃 Setting up Database in MongoDB Atlas

1. **Create an account:**
   - Sign up at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2. **Create a Free Cluster:**
   - Deploy a free Shared Cluster (M0).
3. **Configure Network Access:**
   - In Atlas, go to **Network Access** and click **Add IP Address**.
   - Select **Allow Access From Anywhere** (`0.0.0.0/0`) so Render can connect.
4. **Configure Database Access:**
   - Create a database user with a secure password under **Database Access** (give them Read and Write privileges).
5. **Get your Connection String:**
   - Click **Connect** on your Cluster.
   - Choose **Drivers** and copy your connection string.
   - Replace `<username>` and `<password>` with the details of your database user.
   - Set this string as your `MONGODB_URI` environment variable on Render.
