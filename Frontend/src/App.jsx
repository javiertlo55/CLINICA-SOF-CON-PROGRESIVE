import React from "react";
import { Toaster } from "react-hot-toast";
import { AuthProvider } from "./contexts/AuthContext";
import { NotificationProvider } from "./contexts/NotificationContext";
import AppRouter from "./router/AppRouter";
import ChatbaseWidget from "./components/common/ChatbaseWidget"; // Importar el componente
import PWAStatus from "./components/common/PWAStatus";
import ConnectionDetector from "./components/common/ConnectionDetector";
import "./App.css";
import ErrorBoundary from "./components/common/UI/ErrorBoundary";

function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <NotificationProvider>
          <div className="App">
            <ConnectionDetector />
            <AppRouter />
            <ChatbaseWidget /> {/* Agregar el widget aquí */}
            <PWAStatus />
            <Toaster
              position="top-right"
              toastOptions={{
                duration: 4000,
                style: {
                  background: "#363636",
                  color: "#fff",
                },
                success: {
                  duration: 3000,
                  iconTheme: {
                    primary: "#4ade80",
                    secondary: "#fff",
                  },
                },
                error: {
                  duration: 5000,
                  iconTheme: {
                    primary: "#ef4444",
                    secondary: "#fff",
                  },
                },
              }}
            />
          </div>
        </NotificationProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}

export default App;