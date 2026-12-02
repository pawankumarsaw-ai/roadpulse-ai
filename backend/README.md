# 🚀 ROADPULSE AI

**An AI-powered transportation intelligence platform for smarter, safer roads.**

ROADPULSE AI is a full-stack application that helps citizens report road issues (potholes, waterlogging, obstacles) using AI-based photo detection, and enables authorities to manage and resolve complaints efficiently.

---

## 📸 Screenshots

*(Yahan aap apne screenshots ka link daal sakte ho, ya baad mein add karna)*
*   **Citizen Reporting Dashboard** - Dark theme UI with AI detection.
*   **Authority Dashboard** - Manage reports, update statuses.
*   **Interactive Map** - View hazards with color-coded pins (Red=High, Yellow=Medium, Green=Low).
*   **Route Comparison** - Compare fastest vs safer routes.

---

## ✨ Features

*   **🤖 AI-Powered Pothole Detection:** Uses YOLOv8 (Python + FastAPI) to detect potholes from uploaded images.
*   **📍 Geospatial Mapping:** Interactive maps (Leaflet) showing hazard locations.
*   **🏛️ Citizen-to-Government (C2G) Portal:** Citizens report issues, authorities resolve them.
*   **📊 Priority Queue:** AI assigns priority (High/Medium/Low) based on detection confidence.
*   **🛣️ Smart Route Comparison:** Compare the fastest route vs the safer route (fewer hazards).
*   **🔐 Secure Authentication:** User login/registration system.
*   **🖼️ Image Upload:** Upload and view photo evidence for every report.

---

## 🛠️ Technology Stack

### Frontend
*   **React.js** (Vite) - UI Development
*   **Leaflet & OpenStreetMap** - Interactive Maps
*   **CSS3** - Custom Dark Theme Styling

### Backend
*   **Java Spring Boot** - REST APIs
*   **Spring Security** - Authentication & Authorization
*   **Spring Data JPA** - Database ORM

### AI Service
*   **Python** - Programming Language
*   **FastAPI** - Web Framework
*   **YOLOv8 (Ultralytics)** - Pothole Detection Model
*   **OpenCV** - Image Processing

### Database
*   **PostgreSQL** - Relational Database

### Deployment & Tools
*   **Git & GitHub** - Version Control
*   **Postman/REST Client** - API Testing

---

## 🚀 How to Run Locally

### Prerequisites
*   Java 21+
*   Node.js & npm
*   Python 3.10+
*   PostgreSQL

### 1. Clone the Repository
```bash
git clone https://github.com/pawankumarsaw-ai/roadpulse-ai.git
cd roadpulse-ai