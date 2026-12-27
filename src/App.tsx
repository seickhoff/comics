import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import { AppNavbar } from "./components/AppNavbar";
import { AppRoutes } from "./routes/AppRoutes";
import { ToastProvider } from "./context/ToastContext";
import { useIsMobile } from "./hooks/useIsMobile";
import { MobileApp } from "./mobile/MobileApp";
import { JoinPage } from "./account/ui/JoinPage";
import { PasskeyLinkPage } from "./account/ui/PasskeyLinkPage";
import { SessionGate } from "./account/ui/SessionGate";

function AppContent() {
  if (useIsMobile()) return <MobileApp />;

  return (
    <>
      <AppNavbar />
      <div className="container mt-4">
        <AppRoutes />
      </div>
    </>
  );
}

export function App() {
  return (
    <Router>
      <ToastProvider>
        <Routes>
          <Route path="/join/:token" element={<JoinPage />} />
          <Route path="/passkey/:token" element={<PasskeyLinkPage />} />
          <Route
            path="*"
            element={
              <SessionGate>
                <AppContent />
              </SessionGate>
            }
          />
        </Routes>
      </ToastProvider>
    </Router>
  );
}
