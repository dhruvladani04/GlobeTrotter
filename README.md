Team 314(Dhyey,Dhruv,Rajvi,Yash)

Video :  https://drive.google.com/file/d/1UshMa3OgM1TEY0CHjJDARwNFObNwPdhj/view?usp=share_link



````markdown
# 🌍 GlobeTrotter: Your Smart Travel Booking Platform

Welcome to GlobeTrotter, a full-stack travel booking platform built with Next.js. This application empowers administrators to dynamically create and manage a rich catalog of travel packages. Users can explore these live trips, securely book their dream vacations using Razorpay, and get instant travel advice from a smart AI chatbot, all within a secure, OTP-authenticated environment.

![GlobeTrotter User Dashboard](![WhatsApp Image 2025-08-12 at 10 30 59](https://github.com/user-attachments/assets/1900af0a-2eb8-45c4-885f-00f4d84afcff))
)

## ✨ Key Features

* Admin Content Management: A comprehensive admin dashboard to manage the core "ingredients" of travel:
    * 📍 Locations: Add and manage cities and countries.
    * 🏨 Hotels: Maintain a list of available hotels with details.
    * 🎉 Activities: Curate a catalog of fun activities for travelers.
* Dynamic Trip Creation: A two-stage trip lifecycle for robust package management:
    * 📝 Blueprint Trips: Admins can design detailed trip itineraries to calculate a base cost.
    * 🚀 Live Trips: "Publish" blueprints by adding a profit margin and start date, making them available for users to book.
* Secure User Authentication: A safe and modern login system for users:
    * 🔐 OTP Verification: Email-based One-Time Password (OTP) system for secure registration and login.
    * 🔑 JWT Sessions: Uses JSON Web Tokens (JWT) to manage user sessions and authorize actions.
* 💳 Secure Online Payments: Integrated with Razorpay to provide a seamless and secure checkout experience for booking trips.
* User Dashboard: A personalized space for users to:
    * ✈️ Browse all available live trips.
    * 📅 Book trips and complete payments online.
    * 🗺️ View and manage their own booked trips.
* 🤖 AI-Powered Chatbot: An intelligent travel assistant integrated directly into the dashboard:
    * Internal Knowledge: Quickly answers common questions using a curated local dataset.
    * External Search & AI: Falls back to the Tavily Search API and Google's Gemini AI to provide structured, helpful answers with source citations for complex queries.

## 🛠️ Tech Stack

* Framework: [Next.js](https://nextjs.org/) (React)
* Language: [TypeScript](https://www.typescriptlang.org/)
* Database ORM: [Prisma](https://www.prisma.io/)
* Database: [PostgreSQL](https://www.postgresql.org/)
* Authentication: [JWT](https://jwt.io/), [bcrypt](https://www.npmjs.com/package/bcrypt), [Nodemailer](https://nodemailer.com/)
* Payments: [Razorpay](https://razorpay.com/)
* AI & Search: [Google Gemini API](https://ai.google.dev/), [Tavily API](https://tavily.com/)
* Styling: CSS Modules / Global CSS

## 🏗️ System Architecture

GlobeTrotter is built on a cohesive full-stack architecture where the frontend and backend are managed within a single Next.js project.

```mermaid
flowchart TD
    subgraph "Frontend (Browser)"
        direction LR
        A["User Dashboard (React)"]
        B["Admin Dashboard (React)"]
        C["Chatbot UI (React)"]
    end

    subgraph "Backend (Next.js API Routes)"
        direction LR
        D["Auth & Content APIs"]
        E["Trip Lifecycle APIs"]
        F["Payment APIs"]
        G["Chatbot API"]
    end

    subgraph "Services & Database"
        direction LR
        H[Prisma ORM]
        I[PostgreSQL Database]
        J[External Services (Gemini, Tavily, Nodemailer)]
        K[Payment Gateway (Razorpay)]
    end

````

## 🚀 Getting Started

Follow these steps to get a local copy of GlobeTrotter up and running.

### Prerequisites

  * Node.js (v18.x or later)
  * npm, yarn, or pnpm
  * PostgreSQL database
  * A Razorpay account for API keys

### 1\. Clone the Repository

```bash
git clone [https://github.com/dhruvladani04/GlobeTrotter.git](https://github.com/dhruvladani04/GlobeTrotter.git)
cd GlobeTrotter
```

### 2\. Install Dependencies

```bash
npm install
# or
yarn install
```

### 3\. Set Up Environment Variables

Create a `.env.local` file in the root of the project and add the following environment variables.

```env
# Database
DATABASE_URL="postgresql://USERNAME:PASSWORD@HOST:PORT/DATABASE_NAME"

# Authentication
JWT_SECRET="your_super_secret_jwt_key"

# GMail for sending OTP emails
GMAIL_USER="your-email@gmail.com"
GMAIL_PASS="your-gmail-app-password"

# AI & Search APIs
GOOGLE_API_KEY="your_google_gemini_api_key"
TAVILY_API_KEY="your_tavily_api_key"

# Razorpay Payments
# The Key ID is public and used on the frontend
NEXT_PUBLIC_RAZORPAY_KEY_ID="your_razorpay_key_id"
# The Key Secret is private and used only on the backend
RAZORPAY_KEY_SECRET="your_razorpay_key_secret"
```

### 4\. Set Up the Database

Run the Prisma migration command to set up your database schema. This will create all the necessary tables.

```bash
npx prisma migrate dev
```

You can also use `npx prisma studio` to view and manage your database data through a web interface.

### 5\. Run the Development Server

Start the Next.js development server.

```bash
npm run dev
```

The application will be available at `http://localhost:3000`.

  * The user login/registration page is at `/`.
  * The admin login page is at `/admin`.

## 📂 Project Structure

The codebase is organized logically to separate concerns between the frontend UI, backend API logic, and shared utilities.

```
/
├── prisma/
│   ├── schema.prisma         # Defines the database schema (models and relations)
│   └── migrations/           # Database migration history
├── public/                     # Static assets (images, fonts)
├── src/
│   ├── components/             # Reusable React components (e.g., TravelChatbot.tsx)
│   ├── data/                   # Static data (e.g., travelData.ts for the chatbot)
│   ├── lib/                    # Shared utility functions (e.g., prisma.ts, auth.ts)
│   ├── pages/
│   │   ├── api/                # Backend API routes (e.g., chat.ts, payment-verification.ts)
│   │   ├── admin/              # Admin-facing pages (dashboard, login)
│   │   ├── users/              # User-facing pages (dashboard)
│   │   ├── _app.tsx            # Global App component
│   │   ├── _document.tsx       # Custom HTML document structure
│   │   └── index.tsx           # Homepage (user login/registration)
│   └── styles/                 # Global CSS styles
├── .env.local                  # Environment variables (not committed)
├── next.config.ts              # Next.js configuration
└── package.json
```

## Core Concepts Explained

### User Authentication Flow

1.  **Register/Login**: A user provides their email and password.
2.  **OTP Generation**: The system sends a 6-digit One-Time Password (OTP) to the user's email via Nodemailer.
3.  **OTP Verification**: The user enters the OTP. The backend validates it against the stored, time-sensitive code.
4.  **JWT Issuance**: Upon successful verification, the backend generates a JWT containing the user's ID and email.
5.  **Session Management**: The JWT is stored in the browser's local storage and sent in the `Authorization` header for all protected API requests.

### Trip Lifecycle Management

1.  **Blueprint Creation (`trips` table)**: An admin designs a trip by combining cities, hotels, and activities. The system calculates a `base_cost`. At this stage, the trip is an internal draft (`is_live: false`).
2.  **Making a Trip Live (`live_trips` table)**: The admin selects a blueprint, adds a `profit_margin`, `start_date`, and other commercial details. A new record is created in the `live_trips` table, and the original blueprint is marked as `is_live: true`. Only these "live" trips are visible to users.

### Payment Flow with Razorpay

1.  **Create Order**: When a user clicks "Book Now," the frontend calls a backend API. This API creates an "Order" with the Razorpay API using the trip's final cost and returns an `order_id`.
2.  **Initialize Checkout**: The frontend uses the received `order_id` and the public `RAZORPAY_KEY_ID` to initialize Razorpay's Checkout script, which opens a secure payment modal.
3.  **Process Payment**: The user enters their payment details directly into the Razorpay modal.
4.  **Verify Payment**: After the user completes the payment, Razorpay sends a request with payment details and a digital signature to a dedicated webhook endpoint on our backend (e.g., `/api/payment-verification`).
5.  **Confirm Booking**: The backend verifies the signature using the `RAZORPAY_KEY_SECRET` to ensure the transaction is authentic. Upon successful verification, the user's trip is officially marked as "enrolled" or "confirmed" in the database.

### AI Chatbot Logic

1.  **Local Data Check**: The query is first checked against a curated `travelData.ts` file for common destinations. If a match is found, a fast, pre-defined response is returned.
2.  **External Search (Fallback)**: If no local data is found, the query is sent to the **Tavily API** to perform a web search for relevant travel information.
3.  **AI Processing**: The search results are passed to the **Google Gemini API** along with a system prompt. Gemini synthesizes the information, formats it into a clear, structured answer, and includes source citations.

<!-- end list -->

```
```
