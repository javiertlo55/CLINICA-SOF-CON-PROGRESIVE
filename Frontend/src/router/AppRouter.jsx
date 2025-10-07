import React from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import Login from "../pages/auth/Login";
import Dashboard from "../pages/dashboard/Dashboard";
import UsersPage from "../pages/users/UsersPage";
import UserForm from "../pages/users/UserForm";
import UserDetails from "../pages/users/UserDetails";
import ProtectedRoute from "./ProtectedRoute";
import PublicRoute from "./PublicRoute";
import Loading from "../components/common/UI/Loading";
import NotFound from "../pages/NotFound";
import OfflinePage from "../pages/OfflinePage";
import Layout from "../components/common/Layout/Layout";
import RolesPermissions from "../pages/users/RolesPermissions";
import PermissionsManager from '../pages/users/PermissionsManager';


const AppRouter = () => {
  const { isLoading } = useAuth();

  if (isLoading) {
    return <Loading message="Inicializando aplicación..." />;
  }

  return (
    <Router>
      <Routes>
        {/* Rutas públicas */}
        <Route
          path="/login"
          element={
            <PublicRoute>
              <Login />
            </PublicRoute>
          }
        />

        {/* Rutas protegidas CON Layout */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          {/* Rutas hijas que se renderizan dentro del Layout */}
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          {/* Rutas para Usuarios*/}
          <Route path="usuarios" element={<UsersPage />} />
          <Route path="usuarios/nuevo" element={<UserForm />} />
          <Route path="usuarios/editar/:id" element={<UserForm />} />
          <Route path="/usuarios/detalles/:id" element={<UserDetails />} />
          <Route path="usuarios/roles" element={<RolesPermissions />} />
          <Route path="usuarios/permisos" element={<PermissionsManager />} />
          {/* Agrega aquí más rutas protegidas */}
          <Route path="pacientes" element={<div>Pacientes</div>} />
          <Route path="citas" element={<div>Citas</div>} />
          <Route path="configuracion" element={<div>Configuración</div>} />
        </Route>

        {/* Ruta offline */}
        <Route path="/offline" element={<OfflinePage />} />
        
        {/* Ruta 404 */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Router>
  );
};

export default AppRouter;
