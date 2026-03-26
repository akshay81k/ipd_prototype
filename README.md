# KarbonShrunkhala 🌿

**Blockchain-Based Blue Carbon Registry and MRV (Measurement, Reporting, Verification) System**

KarbonShrunkhala is a decentralized platform designed to automate the registration, verification, and trading of Blue Carbon credits (Mangroves, Seagrass, Salt Marshes) using satellite-based NDVI monitoring and blockchain-backed credit issuance.

## 🚀 Achievements So Far

We have successfully built a fully functional college demo prototype featuring:

### 1. Role-Based Architecture
Four distinct dashboards with hardcoded authentication for demonstration:
- **NGO Dashboard:** Project registration with **Leaflet.js** map integration for GeoJSON boundary drawing and mock IPFS/Blockchain storage.
- **Verifier Dashboard:** Satellite-based MRV pipeline featuring a **Recharts NDVI time-series graph** comparing baseline vs. current growth. 
- **Corporate Buyer Dashboard:** Marketplace for browsing verified listings, purchasing credits, and generating **ESG Carbon Retirement Certificates** (with Print-to-PDF).
- **Admin Dashboard:** High-level system oversight with stat aggregates and a bar chart showing credits issued per month.

### 2. Key Technical Features
- **Smart Contract Simulation:** Ethers.js logic to simulate Polygon Amoy Testnet transactions (Minting & Retirement).
- **NDVI-Based Verification:** Automated threshold checks comparing Current vs. Baseline NDVI to estimate biomass and carbon sequestration.
- **Data Persistence:** All registered projects and their statuses are persisted across refreshes using `localStorage`.
- **Responsive UI:** A clean, professional green-themed interface built using Bootstrap and custom CSS.

## 🛠️ Tech Stack
- **Frontend:** React.js, React Router, Bootstrap
- **Charts:** Recharts (NDVI & Admin Metrics)
- **Maps:** Leaflet.js (Boundary Scanning)
- **State Management:** React Context API
- **Persistence:** LocalStorage & Web APIs

### Demo Credentials (All passwords: "demo")
- **NGO:** `ngo`
- **Verifier:** `verifier`
- **Corporate:** `corporate`
- **Admin:** `admin`

---
*Developed for the NCCR Prototype Demo · 2024*
