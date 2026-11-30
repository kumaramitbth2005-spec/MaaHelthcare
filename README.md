# 🏥 HelthMediaCare – Smart Medicine Safety & Drug Interaction Assistant

[![Hackathon](https://img.shields.io/badge/HackInMotion_2026-Pre--Qualifier_Round_Zero-6366f1.svg?style=for-the-badge)](https://github.com/kumaramitbth2005-spec/MaaHelthcare)
[![React](https://img.shields.io/badge/React_19-Vite_8-06b6d4.svg?style=for-the-badge&logo=react)](https://react.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-Express_REST-10b981.svg?style=for-the-badge&logo=node.js)](https://nodejs.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose_Database-47a248.svg?style=for-the-badge&logo=mongodb)](https://www.mongodb.com/)
[![License](https://img.shields.io/badge/License-MIT-06b6d4.svg?style=for-the-badge)](LICENSE)

> **Team Code:** `RICR-HIM-1114`
> **Theme:** Healthcare & HealthTech
> **Problem Statement:** Smart Medicine Safety & Drug Interaction Assistant
> **Repository:** [MaaHelthcare](https://github.com/kumaramitbth2005-spec/MaaHelthcare)
> **Live Project:** https://github.com/kumaramitbth2005-spec/MaaHelthcare

---

## 📌 Executive Summary

**HelthMediaCare** is an AI-powered, clinical-grade digital health assistant designed to eliminate **Adverse Drug Events (ADEs)**, accidental overdose overlaps, and dangerous drug-drug interactions.

By integrating **FDA clinical guidelines**, **fuzzy-search misspelling tolerance**, **Fast2SMS mobile OTP verification**, **interactive 3D holographic heart visualization**, and **geospatial emergency hospital radar**, HelthMediaCare empowers patients and caregivers with immediate, clear, and action-oriented medication safety insights.

---

## 🔍 System Architecture Blueprint

```
+-----------------------------------------------------------------------------------+
|                                  USER ACCESS                                      |
|                              React 19 Vite Frontend                               |
+----------------------------------------+------------------------------------------+
                                         |
            +----------------------------+----------------------------+
            |                                                         |
+-----------v-------------------+                         +-----------v-------------------+
|    3D CANVAS VISUALIZATION    |                         |    REST API BACKEND ENGINE    |
|   Three.js Holographic Heart  |                         |     Node.js + Express.js      |
+-------------------------------+                         +-----------+-------------------+
                                                                      |
            +----------------------------+----------------------------+
            |                            |                            |
+-----------v-----------+    +-----------v-----------+    +-----------v-----------+
|   MONGODB ATLAS DB    |    |     OPENFDA API       |    |  OPENSTRMAP OVERPASS  |
|  Users, Meds, Logs    |    | Interaction Guidelines|    | Emergency Hospital GPS|
+-----------------------+    +-----------------------+    +-----------------------+
```

---

## 🛠️ Technology Stack

| Layer | Technology Used | Purpose |
| :--- | :--- | :--- |
| **Frontend Framework** | `React 19` + `Vite 8` | High-performance SPA with fast hot-module reloading |
| **Styling & Design** | `Vanilla CSS` + `Glassmorphism` | Modern dark glass design system & live Day/Dark themes |
| **3D Holographic Engine** | `Three.js` + `WebGL` + `Framer Motion` | Futuristic 3D anatomical heart with orbital rings & ECG |
| **Backend Engine** | `Node.js` + `Express.js` | Modular REST API server with MVC architecture |
| **Database** | `MongoDB` + `Mongoose` | Scalable NoSQL storage for users, prescriptions & logs |
| **Mobile SMS Gateway** | `Fast2SMS API` | Instant 6-digit OTP authentication & emergency alerts |
| **Geospatial Mapping** | `Leaflet` + `OpenStreetMap` | Real-time browser GPS hospital lookup & distance calculation |
| **Clinical Intelligence** | `OpenFDA API` | Real-world active compound interactions & drug classifications |

---

## ⚡ Key Features & Requirements Checklist

| Requirement / Criterion | Status | Implementation Details |
| :--- | :---: | :--- |
| **1. User Authentication** | ✅ **100% Completed** | Fast2SMS mobile OTP verification & email authentication with JWT |
| **2. Fuzzy Medicine Search** | ✅ **100% Completed** | Handles misspelled queries (e.g. `paracetal` → `Paracetamol 650mg`) |
| **3. Drug Interaction Engine** | ✅ **100% Completed** | Multi-compound scanning based on FDA clinical rules |
| **4. Risk Classification** | ✅ **100% Completed** | Categorizes interactions as Critical / Moderate / Minor / Safe |
| **5. 3D Holographic Heart** | ✅ **100% Completed** | Futuristic glass heart with orbital rings, ECG waveform & heartbeat |
| **6. Geospatial Hospital Radar** | ✅ **100% Completed** | Leaflet GPS radar with live distance & direction to hospitals |
| **7. Guest Session Support** | ✅ **100% Completed** | Full dashboard access without login, persistent session |
| **8. Light / Dark Theme** | ✅ **100% Completed** | Seamless switch between Dark Glassmorphism and Day Light theme |
| **9. Patient Analytics & Vitals** | ✅ **100% Completed** | Dosage adherence score, active medicine tracker, and scan counters |
| **10. Security & ESLint Compliance** | ✅ **100% Completed** | 0 ESLint errors, masked `.env` secrets, JWT protection |

---

## 🔒 Security & Best Practices

- **Root `.gitignore`:** Strict exclusion of `node_modules/`, `.env`, build outputs, and editor artifacts.
- **Environment Isolation:** Secrets managed via `.env` with fallback environment schema validated in `backend/src/config/`.
- **Input Sanitization:** Fuzzy query parameter encoding and MongoDB projection safeguards to prevent injection attacks.
- **JWT Protection:** Signed JWT tokens for protected dashboard routes.

---

## 🚀 Quick Start & Local Setup Guide

### Prerequisites
- `Node.js` v18.0 or higher
- `npm` v9.0 or higher
- `MongoDB` local instance or MongoDB Atlas Connection URI

### 1. Clone Repository & Install Dependencies
```bash
git clone https://github.com/kumaramitbth2005-spec/MaaHelthcare.git
cd MaaHelthcare

# Install Frontend Dependencies
npm install

# Install Backend Dependencies
cd backend
npm install
cd ..
```

### 2. Configure Environment Variables
Create a `.env` file inside `backend/`:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/helthmedacare
JWT_SECRET=<your_secure_random_jwt_secret_key>
FAST2SMS_API_KEY=<your_fast2sms_api_key>
GEMINI_API_KEY=<your_gemini_api_key>
```

### 3. Run Development Servers
```bash
# Terminal 1: Run Frontend Dev Server (Port 5173)
npm run dev

# Terminal 2: Run Backend Dev Server (Port 5000)
cd backend
npm run dev
```

Open browser at `http://localhost:5173` to access HelthMediaCare.

---

## 📁 Repository Structure

```
MaaHelthcare/
├── .gitignore                      # Root Git Ignore
├── README.md                       # Project Documentation
├── package.json                    # Frontend Package Configuration
├── vite.config.js                  # Vite Config
├── index.html                      # Entry HTML
├── src/
│   ├── components/
│   │   ├── BrandLogoMark.jsx       # C + ECG Pulse Brand Logo SVG
│   │   ├── dashboard/              # Dashboard Components
│   │   │   ├── NearbyHospitalsMap.jsx
│   │   │   ├── UserProfile.jsx
│   │   │   ├── AppSettings.jsx
│   │   │   ├── MedicineSearch.jsx
│   │   │   ├── DrugInteractionChecker.jsx
│   │   │   ├── SymptomChecker.jsx
│   │   │   └── Header.jsx
│   │   └── landing/                # 3D Holographic Components
│   │       ├── HolographicHeart3D.jsx
│   │       ├── NeuralBrain3D.jsx
│   │       └── Scene3DBackground.jsx
│   ├── pages/                      # Landing, Auth & Dashboard Pages
│   └── styles/                     # Glassmorphic CSS Theme Files
└── backend/                        # Express Node.js Backend Server
    ├── package.json
    └── src/
        ├── controllers/
        ├── middleware/
        ├── models/
        └── routes/
```

---

## 🌐 Project Links

| Resource | Link |
| :--- | :--- |
| **GitHub Repository** | https://github.com/kumaramitbth2005-spec/MaaHelthcare |
| **Clone URL** | `git clone https://github.com/kumaramitbth2005-spec/MaaHelthcare.git` |

---

## ⚕️ Medical Disclaimer

*HelthMediaCare is an educational and decision-support tool. It does not replace professional medical advice, diagnosis, or treatment. Always seek the advice of your physician or other qualified health provider with any questions you may have regarding a medical condition or prescription medication regime.*
