# TEARS Foundation — Web Platform

A full-stack web application built for **TEARS Foundation** to manage volunteer registrations, in-kind supply pledges, community memberships, and monetary contributions.

**Live Demo:** [https://rewf-mj7n.onrender.com](https://rewf-mj7n.onrender.com)

---

## Features
* **Volunteer Onboarding (`volunteer.html`):** Collects applicant details, availability, and areas of contribution directly into PostgreSQL.
* **In-Kind Supply Pledges (`donate-supplies.html`):** Enables donors to pledge books, stationery, food packets, and school essentials with pickup/handover preferences.
* **Community Membership (`membership.html`):** Supports supporter membership sign-ups integrated with Razorpay checkout.
* **Monetary & Kit Donations (`donate.html`):** Processes direct contributions and student kit sponsorships via Razorpay Orders & signature verification.
* **Compliance & Policy Pages:** Includes dedicated Privacy Policy, Terms & Conditions, and Refund & Cancellation Policy pages required for payment gateway compliance.
* **Automated Schema Initialization:** Automatically creates required PostgreSQL tables (`volunteers`, `donations`, `memberships`, `monetary_donations`) on server startup.

---

## Tech Stack
* **Frontend:** HTML5, CSS3, Vanilla JavaScript (served statically via Express)
* **Backend:** Node.js, Express.js
* **Database:** PostgreSQL (`pg` connection pool with SSL support in production)
* **Payments:** Razorpay Orders & Signature Verification API
* **Hosting:** Render Web Service & Cloud PostgreSQL

---

## Project Structure
```text
REWF/
├── client/                     # Static frontend pages, styles & client-side scripts
│   ├── assets/                 # Images, icons & media
│   ├── css/                    # Stylesheets
│   ├── js/                     # Form submission & Razorpay API handlers
│   ├── index.html              # Landing page
│   ├── why-education.html      # Mission & cause overview
│   ├── what-we-do.html         # Programs & initiatives
│   ├── our-impact.html         # Impact highlights
│   ├── volunteer.html          # Volunteer registration form
│   ├── donate-supplies.html    # In-kind supplies pledge form
│   ├── membership.html         # Membership registration
│   ├── donate.html             # Monetary donation page
│   ├── privacy-policy.html     # Privacy Policy
│   ├── terms.html              # Terms & Conditions
│   └── refund-policy.html      # Refund & Cancellation Policy
├── server/                     # Express backend & database layer
│   ├── index.js                # REST API endpoints, static hosting & DB init
│   ├── package.json            # Server dependencies & start scripts
│   └── .env.example            # Environment variable template
├── .gitignore
└── README.md
```

---

## API Endpoints
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Checks server & PostgreSQL connection status |
| `POST` | `/api/
