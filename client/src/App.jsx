import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./auth/AuthContext.jsx";
import ProtectedRoute from "./auth/ProtectedRoute.jsx";
import AuthPage from "./pages/AuthPage.jsx";
import DashboardPage from "./pages/DashboardPage.jsx";

function PublicOnly({ children }) {
  const { token } = useAuth();
  return token ? <Navigate to="/" replace /> : children;
}

export default function App() {
  return (
    <Routes>
      <Route
        element={<PublicOnly><AuthPage mode="login" /></PublicOnly>}
        path="/login"
      />
      <Route
        element={<PublicOnly><AuthPage mode="register" /></PublicOnly>}
        path="/register"
      />
      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardPage />} path="/" />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
