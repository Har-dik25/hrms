# Nexus HR Core - Frontend

A modern, responsive, and user-centric Human Resource Management System frontend built with **React**, **Vite**, and **Tailwind CSS**. This dashboard provides an intuitive interface for both Admins and Employees, featuring real-time data visualization, interactive forms, and a sleek glassmorphism design.

## 🚀 Key Features

*   **Modern UI/UX:** Built with React & Tailwind CSS, featuring subtle **Glassmorphism** and dark/light mode support.
*   **Role-Based Dashboards:** Distinct views for `Admin` (Analytics, Approvals) vs. `Employee` (Check-in, History).
*   **Real-Time Data:** Updates instantaneously (via Context and optimistic UI) for smoother interactions.
*   **Interactive Charts:** Uses `Recharts` for visualizing attendance trends and leave balances.
*   **Optimized Performance:** Fast load times with Vite and code splitting.
*   **Production Ready:** Dockerized with Nginx for reliable deployment.

## 🛠️ Tech Stack

*   **Core:** [React 18+](https://react.dev/)
*   **Build Tool:** [Vite](https://vitejs.dev/)
*   **Styling:** [Tailwind CSS](https://tailwindcss.com/)
*   **State Management:** React Context API & Axios
*   **Charts:** [Recharts](https://recharts.org/)
*   **Icons:** Lucide React
*   **Containerization:** Docker (Nginx)

## 📂 Project Structure

```bash
frontend/
├── public/                 # Static assets
├── src/
│   ├── api/                # Axios interceptors & API calls
│   ├── components/         # Reusable UI (Buttons, Cards, Modals)
│   ├── context/            # Global State (Auth, Theme)
│   ├── pages/              # Route Components (Dashboard, Login)
│   ├── utils/              # Helper functions
│   ├── App.jsx             # Main Router
│   └── main.jsx            # Entry point
├── Dockerfile              # Production build container
├── tailwind.config.js      # Style configurations
└── vite.config.js          # Build configurations
```

## ⚙️ Setup & Installation

### Prerequisites
*   Node.js 18+
*   Backend API Running (locally or remotely)

### 1. Clone the Repository
```bash
git clone https://github.com/Har-dik25/hrms-frontend.git
cd hrms-frontend
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure Environment Variables
Create a `.env` file in the root directory:
```bash
# Point to your Backend API URL
VITE_API_URL=http://localhost:8000
```
*Note: Do not add a trailing slash `/` at the end of the URL.*

### 4. Run Locally
```bash
npm run dev
```
The application will be available at `http://localhost:5173`.

### 5. Run with Docker (Production Build)
```bash
docker build -t hrms-frontend .
docker run -p 80:80 hrms-frontend
```

## 🎨 Design Philosophy

*   **Simplicity:** Minimalist layout to reduce cognitive load.
*   **Feedback:** Toast notifications for every action (Success/Error).
*   **Responsiveness:** Fully functional on desktop, tablet, and mobile.

## 🤝 Contributing
Contributions are welcome! Please open an issue or submit a pull request.
