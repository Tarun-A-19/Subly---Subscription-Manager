# Subly — Smart Subscription Manager & Tracker

Subly is a cross-platform, automated subscription tracking ecosystem designed to help you regain control over your recurring expenses. By seamlessly connecting with your banking data, parsing Gmail receipts, and running a native desktop agent to track actual app usage, Subly intelligently flags "Zombie Subscriptions" — the apps you're paying for but never use.

![Subly Cover](https://github.com/Tarun-A-19/Subly---Subscription-Manager/assets/placeholder.png)

## 🌟 Key Features

* **Auto-Discovery**: Connect via Google OAuth to automatically parse email receipts and discover hidden subscriptions.
* **Native Usage Tracking**: A lightweight Electron desktop agent tracks exactly how many hours you use specific applications (e.g., Adobe, GitHub Copilot).
* **Zombie Detection Engine**: Powered by Scikit-Learn's Isolation Forest, the ML backend identifies high-cost, low-usage subscriptions.
* **ARIMA Spending Forecasts**: Predicts your upcoming monthly expenditures using time-series forecasting.
* **Action Center**: Gives you one-click guides to cancel unwanted subscriptions across various platforms.
* **Cross-Platform UI**: A stunning, modern React frontend with Neo-Brutalist design tokens and Framer Motion animations.

## 🛠 Tech Stack

### Frontend (Web)
* React 19 / Vite 5
* Tailwind CSS / Framer Motion
* React Three Fiber / GSAP (for 3D and rich animations)
* TanStack React Query

### Backend (API)
* Python 3.11+ / FastAPI
* PostgreSQL / asyncpg / SQLAlchemy
* Scikit-Learn / Statsmodels (Machine Learning algorithms)
* PyJWT / SlowAPI (Security)

### Desktop Agent
* Electron.js
* Custom OS deep-linking (`subly://auth`) for secure JWT handoffs

## 🚀 Getting Started

Follow these steps to run Subly locally. You will need Node.js, Python 3.11+, and PostgreSQL installed.

### 1. Database Setup
Ensure PostgreSQL is running and update the `DATABASE_URL` in `backend/.env`.

### 2. Run the FastAPI Backend
```bash
cd backend
python -m venv venv
source venv/bin/activate  # Or .\venv\Scripts\activate on Windows
pip install -r requirements.txt
alembic upgrade head
uvicorn main:app --host 0.0.0.0 --reload
```
*The API will run on `http://localhost:8000`*

### 3. Run the React Frontend
Open a new terminal window:
```bash
cd frontend
npm install
npm run dev
```
*The web app will run on `http://localhost:5173`*

### 4. Run the Electron Desktop Agent
Open a third terminal window:
```bash
cd desktop-agent
npm install
npm start
```
*The desktop agent will appear in your system tray and listen for deep links.*

## 🔒 Security & Privacy
Subly takes your data seriously. Tracking data is aggregated locally, tokens are securely passed via OS deep-linking, and the backend is heavily protected against rate-limiting and XSS.

## 📄 License
This project is licensed under the MIT License.
