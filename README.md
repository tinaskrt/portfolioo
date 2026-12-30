# Maria Cristina Florida — Interactive 3D Personal Portfolio

A cinematic 3D personal portfolio website built with **Next.js (App Router)**, **React**, **TypeScript**, **Tailwind CSS**, **Three.js / React Three Fiber / Drei**, **GSAP ScrollTrigger**, **Lenis**, **Framer Motion**, **Firebase** (Authentication & Cloud Firestore), and **Cloudinary** (image & PDF media hosting via secure server-side uploads).

## Key Experience Flow

**HOME** (Cinematic 3D Forest Hero) → **ABOUT ME** (3-Column Personal Intro + Portrait + View CV) → **EDUCATION & EXPERIENCE** (2-Column Dynamic Timelines) → **INTERACTIVE 3D GLASS FOLDERS** (`Projects`, `Certificates`, `Awards`) → **PORTFOLIO** (Sticky Secondary Nav + Project Detail Modal + Certificate & Award Lightbox Viewers) → **CONTACT** (Validated Form + Social Links)

Plus a protected **`/admin`** dashboard for managing every section, uploading portrait/CV/project/certificate/award assets with live progress bars, and triaging contact messages.

## Getting Started

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env.local` and fill in your Firebase web app config:
   ```bash
   cp .env.example .env.local
   ```
   Optional server-only variables for Contact Form email forwarding:
   - `RESEND_API_KEY`
   - `CONTACT_RECIPIENT_EMAIL`
   - `CONTACT_FROM_EMAIL`

   > **Security:** Never prefix secrets like `RESEND_API_KEY` with `NEXT_PUBLIC_`.

3. **Run locally:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) for the public portfolio and [http://localhost:3000/admin](http://localhost:3000/admin) for the Admin Dashboard.

## Firebase & Cloudinary Setup

1. Create a Firebase project (free Spark plan works!) and enable:
   - **Authentication** (Email/Password and/or Google Sign-In; add `localhost` and your Vercel domain under Authorized Domains)
   - **Cloud Firestore** (Standard Edition)
2. Deploy Firestore security rules:
   ```bash
   npx firebase-tools@latest deploy --only firestore:rules
   ```
3. Create a free [Cloudinary](https://cloudinary.com) account and add your server-only credentials to `.env.local` (and Vercel Environment Variables):
   - `CLOUDINARY_CLOUD_NAME`
   - `CLOUDINARY_API_KEY`
   - `CLOUDINARY_API_SECRET`
   - `CLOUDINARY_UPLOAD_FOLDER` (optional, defaults to `portfolio`)
4. Grant admin access to your account by creating a document in Firestore at:
   ```
   admins/{your-firebase-auth-uid}
   ```
   with field `{ role: "admin" }` (or by setting the custom claim `admin: true` via the Firebase Admin SDK).

> **Note:** All uploads go through `/api/upload`, which verifies the caller's Firebase ID token and admin status, validates file type/magic bytes and size (`10 MB` max), signs requests server-side without ever exposing `CLOUDINARY_API_SECRET` to the browser, and cleans up replaced assets automatically.
>
> **Cloudinary permissions troubleshooting:** If uploads return `missing permissions (actions=["create"])`, open the Cloudinary Console → Settings → API Keys. Regenerate or copy a valid API Key/API Secret pair for the configured cloud, enable upload/create access in the account security or subaccount restrictions, update `CLOUDINARY_API_KEY` and `CLOUDINARY_API_SECRET` in `.env.local`, and add the same values to Vercel Environment Variables before redeploying.

> **Note:** Until records are added through `/admin`, the public site shows tasteful, non-fabricated editable placeholders so you never display invented personal details.

## Deploying to Vercel

1. Push this repository to GitHub.
2. Import it in [Vercel](https://vercel.com).
3. Add all environment variables from `.env.example` in **Project Settings → Environment Variables**.
4. Deploy. Add your production Vercel domain to Firebase **Authentication → Settings → Authorized domains**.
