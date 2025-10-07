// Frontend/src/pages/users/UserDetails.jsx
import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Card } from "../../components/common/UI/Card";
import { Button } from "../../components/common/UI/Button";
import Loading from "../../components/common/UI/Loading";
import usersService from "../../services/users.service";
import styles from "./users.module.css";

const UserDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [userRoles, setUserRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadUserDetails();
  }, [id]);

  const loadUserDetails = async () => {
    try {
      setLoading(true);
      setError(null);

      // Cargar datos del usuario
      const userData = await usersService.getUserById(id);
      
      setUser(userData);
      // Los roles ya vienen en userData.roles
      setUserRoles(userData.roles || []);
    } catch (error) {
      console.error("Error loading user details:", error);
      setError("Error al cargar los detalles del usuario");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = () => {
    navigate(`/usuarios/editar/${id}`);
  };

  const handleBack = () => {
    navigate("/usuarios");
  };

  const handleToggleStatus = async () => {
    try {
      await usersService.toggleUserStatus(id);
      loadUserDetails(); // Recargar datos
    } catch (error) {
      console.error("Error toggling user status:", error);
      alert("Error al cambiar el estado del usuario");
    }
  };

  const handleResetPassword = async () => {
    if (window.confirm("¿Estás seguro de resetear la contraseña de este usuario?")) {
      try {
        const response = await usersService.resetUserPassword(id);
        alert(`Contraseña reseteada. Nueva contraseña: ${response.new_password}`);
      } catch (error) {
        console.error("Error resetting password:", error);
        alert("Error al resetear la contraseña");
      }
    }
  };

  if (loading) {
    return <Loading message="Cargando detalles del usuario..." />;
  }

  if (error) {
    return (
      <div className={styles.errorState}>
        <h2>Error</h2>
        <p>{error}</p>
        <Button variant="outline" onClick={handleBack}>
          Volver a Usuarios
        </Button>
      </div>
    );
  }

  if (!user) {
    return (
      <div className={styles.errorState}>
        <h2>Usuario no encontrado</h2>
        <p>El usuario que buscas no existe o ha sido eliminado.</p>
        <Button variant="outline" onClick={handleBack}>
          Volver a Usuarios
        </Button>
      </div>
    );
  }

  return (
    <div className={styles.userDetailsPage}>
      <div className={styles.pageHeader}>
        <h1>Detalles del Usuario</h1>
        <div className={styles.headerActions}>
          <Button variant="outline" onClick={handleBack}>
            ← Volver
          </Button>
          <Button variant="primary" onClick={handleEdit}>
            Editar Usuario
          </Button>
        </div>
      </div>

      <div className={styles.detailsGrid}>
        {/* Información Personal */}
        <Card className={styles.detailCard}>
          <div className={styles.cardHeader}>
            <h3>Información Personal</h3>
            <span
              className={`${styles.statusBadge} ${
                user.is_active ? styles.active : styles.inactive
              }`}
            >
              {user.is_active ? "Activo" : "Inactivo"}
            </span>
          </div>

          <div className={styles.detailsGrid}>
            <div className={styles.detailItem}>
              <label>Nombre Completo:</label>
              <span>{user.nombre_completo}</span>
            </div>
            <div className={styles.detailItem}>
              <label>Username:</label>
              <span>{user.username}</span>
            </div>
            <div className={styles.detailItem}>
              <label>Email:</label>
              <span>{user.email}</span>
            </div>
            <div className={styles.detailItem}>
              <label>Teléfono:</label>
              <span>{user.telefono || "No especificado"}</span>
            </div>
            <div className={styles.detailItem}>
              <label>Especialidad:</label>
              <span>{user.especialidad || "No especificado"}</span>
            </div>
            <div className={styles.detailItem}>
              <label>N° Colegiado:</label>
              <span>{user.numero_colegiado || "No especificado"}</span>
            </div>
          </div>
        </Card>

        {/* Información de Clínica */}
        <Card className={styles.detailCard}>
          <div className={styles.cardHeader}>
            <h3>Información de Clínica</h3>
          </div>

          <div className={styles.detailsGrid}>
            <div className={styles.detailItem}>
              <label>Clínica:</label>
              <span>{user.clinica?.nombre || `ID: ${user.id_clinica}`}</span>
            </div>
            {user.clinica?.direccion && (
              <div className={styles.detailItem}>
                <label>Dirección:</label>
                <span>{user.clinica.direccion}</span>
              </div>
            )}
            {user.clinica?.telefono && (
              <div className={styles.detailItem}>
                <label>Teléfono Clínica:</label>
                <span>{user.clinica.telefono}</span>
              </div>
            )}
            {user.clinica?.email && (
              <div className={styles.detailItem}>
                <label>Email Clínica:</label>
                <span>{user.clinica.email}</span>
              </div>
            )}
          </div>
        </Card>

        {/* Roles y Permisos */}
        <Card className={styles.detailCard}>
          <div className={styles.cardHeader}>
            <h3>Roles Asignados</h3>
          </div>

          {userRoles.length > 0 ? (
            <div className={styles.rolesList}>
              {userRoles.map((role) => (
                <div key={role.id || role.nombre} className={styles.roleItem}>
                  <div className={styles.roleInfo}>
                    <strong>{role.nombre || role.nombre_rol}</strong>
                    <p>{role.descripcion || "Sin descripción"}</p>
                  </div>
                  <span className={styles.roleStatus}>Activo</span>
                </div>
              ))}
            </div>
          ) : (
            <p className={styles.noRoles}>No tiene roles asignados</p>
          )}
        </Card>

        {/* Información del Sistema */}
        <Card className={styles.detailCard}>
          <div className={styles.cardHeader}>
            <h3>Información del Sistema</h3>
          </div>

          <div className={styles.detailsGrid}>
            <div className={styles.detailItem}>
              <label>Fecha de Registro:</label>
              <span>
                {user.fecha_creacion
                  ? new Date(user.fecha_creacion).toLocaleDateString("es-ES")
                  : "No disponible"}
              </span>
            </div>
            <div className={styles.detailItem}>
              <label>Último Acceso:</label>
              <span>
                {user.ultimo_acceso
                  ? new Date(user.ultimo_acceso).toLocaleString("es-ES")
                  : "Nunca"}
              </span>
            </div>
            <div className={styles.detailItem}>
              <label>Intentos Fallidos:</label>
              <span>{user.intentos_fallidos || 0}</span>
            </div>
          </div>
        </Card>
      </div>

      {/* Acciones */}
      <Card className={styles.actionsCard}>
        <h3>Acciones Administrativas</h3>
        <div className={styles.actionButtons}>
          <Button variant="outline" onClick={handleEdit}>
            Editar Usuario
          </Button>
          <Button variant="outline" onClick={handleToggleStatus}>
            {user.is_active ? "Desactivar" : "Activar"} Usuario
          </Button>
          <Button variant="outline" color="warning" onClick={handleResetPassword}>
            Resetear Contraseña
          </Button>
        </div>
      </Card>
    </div>
  );
};

export default UserDetails;