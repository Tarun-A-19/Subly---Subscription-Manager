# How to Run Subly

To run the full application, you need to open three separate terminal windows. 

### Terminal 1: Backend Server (FastAPI)
This terminal will run the Python backend which handles the database, authentication, and the API.

```powershell
cd "C:\College\Projects\Subscription Manager\subscription-tracker"
.\venv\Scripts\activate
uvicorn backend.main:app --host 0.0.0.0 --reload
```
*The backend will run on `http://localhost:8000` (and on your local network IP)*

---

### Terminal 2: Frontend Server (React)
This terminal will run the React frontend UI that you see in your browser.

```powershell
cd "C:\College\Projects\Subscription Manager\subscription-tracker\frontend"
npm run dev
```
*The frontend will run on `http://localhost:5173`*

---

### Terminal 3: Desktop Agent (Electron)
This terminal runs the local desktop app that scans for installed apps to detect subscriptions on your machine.

```powershell
cd "C:\College\Projects\Subscription Manager\subscription-tracker\desktop-agent"
npm start
```
*This will open the desktop agent window.*

---

### Terminal 4: Mobile Agent (React Native / Expo)
This terminal runs the local Expo development server to test the mobile app on your physical iPhone or Android device.

```powershell
cd "C:\College\Projects\Subscription Manager\subscription-tracker\mobile-app"
npx expo start -c
```
*This will generate a QR code in your terminal. Download the **Expo Go** app on your phone and scan the QR code to launch the mobile tracker! Make sure your phone is connected to the same Wi-Fi network as your PC.*
