# 🥽 VR Rental App — Beginner Guide

Hi! This is your app. Here's how to get it running on YOUR computer, step by step.
Ask a parent to help with the parts marked ⚠️.

## What this app does
- Sign-in page for you (the admin)
- A form where customers enter their details and make a price offer
- A negotiation "bot" that accepts offers between $350–$500
- A dashboard where you accept/reject requests and see active rentals & returns
- Automatically emails the customer when you accept them

---

## Step 1: Install Node.js ⚠️ (ask a parent)
Go to https://nodejs.org and install the "LTS" version. This lets your computer run the app.

## Step 2: Open the project in VS Code
1. Open VS Code
2. File → Open Folder → select the `vr-rental-app` folder
3. Open the built-in Terminal (Terminal → New Terminal)

## Step 3: Install the app's building blocks
In the terminal, type:
```
npm install
```
This downloads the tools the app needs (Express, dotenv, nodemailer).

## Step 4: Set up your secret password file ⚠️
1. Find the file called `.env.example`
2. Make a COPY of it and rename the copy to exactly `.env`
3. Open `.env` and fill in:
   - `ADMIN_EMAIL` — your email
   - `ADMIN_PASSWORD` — your admin password (this is what YOU type to log in)
   - `GMAIL_USER` — your Gmail address
   - `GMAIL_APP_PASSWORD` — see Step 5 below, this is NOT your normal Gmail password!

**Never share your `.env` file with anyone or upload it to GitHub. The `.gitignore` file already protects you from doing this by accident.**

## Step 5: Get a Gmail "App Password" ⚠️ (parent needed — this changes account security settings)
Gmail won't let apps use your real password. Instead:
1. Go to https://myaccount.google.com/security
2. Turn on "2-Step Verification" if it's not on already
3. Search for "App Passwords" in the search bar at the top
4. Create a new App Password, name it "VR Rental App"
5. Copy the 16-letter code it gives you into `.env` as `GMAIL_APP_PASSWORD`

## Step 6: Run the app!
In the terminal:
```
npm start
```
You should see: `✅ Server running! Open http://localhost:3000`

Open that link in your browser. You'll see the sign-in page!

- Sign in with your admin email/password → goes to Dashboard
- Visit `http://localhost:3000/request.html` → this is the customer form

---

## Step 7: Publish it to the internet 🌍 (ask a parent for this step)
Right now the app only works on YOUR computer. To put it on the real internet so anyone can use it, you need a "hosting" service. Good beginner-friendly free options:

- **Render.com** (recommended, has a free tier, works great with Node.js apps)
- **Railway.app**

Basic steps (a parent should help, since it may need billing info):
1. Create a free GitHub account and upload this project (the `.gitignore` file keeps your `.env` safe)
2. Create a free account on Render.com
3. Connect it to your GitHub project
4. In Render's settings, add your `.env` values as "Environment Variables" (same names: ADMIN_EMAIL, ADMIN_PASSWORD, GMAIL_USER, GMAIL_APP_PASSWORD)
5. Click Deploy!

Render will give you a real website link like `https://your-app-name.onrender.com` that anyone can visit.

---

## ⚠️ Important safety & legal notes for parents
Before this goes live to real customers, please review:
- Collecting personal info (email, phone) may require a privacy policy
- Accepting real payments requires a payment processor (like Stripe) — this app currently just tracks agreed prices, it does NOT process real payments yet
- Renting physical equipment to strangers online has real-world risks (non-return, damage, shipping) worth thinking through together

## Ideas for what to build next
- Add real payments with Stripe
- Add photo upload for returned equipment condition
- Add SMS reminders for upcoming returns
