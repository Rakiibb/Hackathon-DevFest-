# Lookup — Centralized Service Finder

A web-based local service discovery platform built with React, Vite, TailwindCSS, and Firebase.

**Course:** CSE 324 — Web Technologies Sessional  
**Student:** Abdus Salam Tasnim (ID: 1118016)  
**University:** BAIUST, Cumilla

---

## Tech Stack

- **Frontend:** React 18, Vite, TailwindCSS v4
- **Backend:** Firebase (Auth + Firestore + Hosting)
- **Routing:** React Router v6

---

## Getting Started

### 1. Install dependencies
```bash
npm install
```

### 2. Run the development server
```bash
npm run dev
```

### 3. Build for production
```bash
npm run build
```

---

## Deploying to Vercel

1. Push this repo to GitHub
2. Go to [vercel.com](https://vercel.com) → Import project
3. Select your GitHub repo
4. Framework preset: **Vite**
5. Click **Deploy** — done!

---

## Setting Yourself as Admin

After registering your account on the site:

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Open your project → Firestore Database
3. Open the `users` collection
4. Find your user document (it's your UID)
5. Change the `role` field from `"user"` to `"admin"`

---

## Firestore Collections

| Collection | Purpose |
|---|---|
| `categories` | Top-level service groups (e.g. Medical) |
| `services` | Services under a category (e.g. Neurologist) |
| `providers` | Businesses or professionals |
| `reviews` | Ratings and written reviews |
| `favorites` | Saved providers per user |
| `suggestions` | Community submissions pending admin approval |
| `users` | User profiles and roles |

---

## User Roles

| Role | Permissions |
|---|---|
| Guest | Browse, search, view |
| Registered User | + Review, favorite, suggest |
| Admin | + Full CRUD, moderation, verification |
