// Frontend/src/pages/users/UsersPage.jsx
import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Card } from "../../components/common/UI/Card";
import { Button } from "../../components/common/UI/Button";
import { Input } from "../../components/common/Forms/Input";
import { Select } from "../../components/common/Forms/Select";
import Loading from "../../components/common/UI/Loading";
import usersService from "../../services/users.service";
import styles from "./users.module.css";

const UsersPage = () => {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  useEffect(() => {
    loadUsers();
  }, [currentPage, statusFilter, searchTerm]);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const params = {
        page: currentPage,
        search: searchTerm,
        is_active:
          statusFilter === "all" ? undefined : statusFilter === "active",
      };

      const response = await usersService.getUsers(params);

      // Manejar diferentes estructuras de respuesta
      if (response.results) {
        // Respuesta paginada estándar de Django REST
        setUsers(response.results);
        setTotalPages(
          response.total_pages ||
            Math.ceil(response.count / (response.page_size || 10))
        );
        setTotalCount(response.count);
      } else if (Array.isArray(response)) {
        // Respuesta como array simple
        setUsers(response);
        setTotalPages(1);
        setTotalCount(response.length);
      } else {
        // Otra estructura
        setUsers(response.data || response.users || []);
        setTotalPages(response.total_pages || 1);
        setTotalCount(response.total_count || response.count || 0);
      }
    } catch (error) {
      console.error("Error loading users:", error);
      setUsers([]);
      setTotalPages(1);
      setTotalCount(0);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setCurrentPage(1);
    loadUsers();
  };

  const handleClearFilters = () => {
    setSearchTerm("");
    setStatusFilter("all");
    setCurrentPage(1);
  };

  const handleDeleteUser = async (id) => {
    if (window.confirm("¿Estás seguro de que quieres eliminar este usuario?")) {
      try {
        await usersService.deleteUser(id);
        loadUsers();
      } catch (error) {
        console.error("Error deleting user:", error);
        alert(
          "Error al eliminar usuario: " +
            (error.response?.data?.message || error.message)
        );
      }
    }
  };

  const handleToggleStatus = async (id) => {
    try {
      await usersService.toggleUserStatus(id);
      loadUsers();
    } catch (error) {
      console.error("Error toggling user status:", error);
      alert(
        "Error al cambiar estado: " +
          (error.response?.data?.message || error.message)
      );
    }
  };

  // Funciones de navegación
  const handleViewUser = (userId) => {
    navigate(`/usuarios/detalles/${userId}`);
  };

  const handleEditUser = (userId) => {
    navigate(`/usuarios/editar/${userId}`);
  };

  const handleCreateUser = () => {
    navigate('/usuarios/nuevo');
  };

  if (loading && users.length === 0) {
    return <Loading message="Cargando usuarios..." />;
  }

  return (
    <div className={styles.usersPage}>
      <div className={styles.pageHeader}>
        <h1>Gestión de Usuarios</h1>
        <Button onClick={handleCreateUser} variant="primary">
          + Nuevo Usuario
        </Button>
      </div>

      {/* Filtros y Búsqueda */}
      <Card className={styles.filtersCard}>
        <form onSubmit={handleSearch} className={styles.searchForm}>
          <Input
            type="text"
            placeholder="Buscar por nombre, email o username..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={styles.searchInput}
          />
          <Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            options={[
              { value: "all", label: "Todos" },
              { value: "active", label: "Activos" },
              { value: "inactive", label: "Inactivos" },
            ]}
            className={styles.filterSelect}
          />
          <Button type="submit" variant="primary">
            Buscar
          </Button>
          <Button type="button" variant="outline" onClick={handleClearFilters}>
            Limpiar
          </Button>
        </form>
      </Card>

      {/* Información de resultados */}
      <div className={styles.resultsInfo}>
        <p>
          Mostrando {users.length} de {totalCount} usuarios
        </p>
      </div>

      {/* Lista de Usuarios */}
      <Card className={styles.usersCard}>
        <div className={styles.usersList}>
          {users.length === 0 ? (
            <div className={styles.emptyState}>
              <p>No se encontraron usuarios</p>
              <Button variant="outline" onClick={handleClearFilters}>
                Limpiar filtros
              </Button>
            </div>
          ) : (
            <>
              {users.map((user) => (
                <div key={user.id} className={styles.userItem}>
                  <div className={styles.userInfo}>
                    <div className={styles.userAvatar}>
                      {user.nombre_completo?.charAt(0) ||
                        user.username?.charAt(0) ||
                        "U"}
                    </div>
                    <div className={styles.userDetails}>
                      <h3>{user.nombre_completo || user.username}</h3>
                      <p>{user.email}</p>
                      <p className={styles.clinicInfo}>
                        Clínica:{" "}
                        {user.clinica?.nombre || `ID: ${user.id_clinica}`}
                      </p>
                      <div className={styles.userMeta}>
                        <span
                          className={`${styles.userStatus} ${user.is_active ? styles.active : styles.inactive}`}
                        >
                          {user.is_active ? "Activo" : "Inactivo"}
                        </span>
                        <span className={styles.userRoles}>
                          Roles:{" "}
                          {user.roles?.map((r) => r.nombre).join(", ") ||
                            "Sin roles"}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className={styles.userActions}>
                    <Button
                      variant="outline"
                      size="small"
                      onClick={() => handleViewUser(user.id)}
                      title="Ver detalles del usuario"
                    >
                      Ver
                    </Button>
                    <Button
                      variant="outline"
                      size="small"
                      onClick={() => handleEditUser(user.id)}
                    >
                      Editar
                    </Button>
                    <Button
                      variant="outline"
                      size="small"
                      onClick={() => handleToggleStatus(user.id)}
                    >
                      {user.is_active ? "Desactivar" : "Activar"}
                    </Button>
                    <Button
                      variant="outline"
                      size="small"
                      color="error"
                      onClick={() => handleDeleteUser(user.id)}
                    >
                      Eliminar
                    </Button>
                  </div>
                </div>
              ))}
            </>
          )}
        </div>

        {/* Paginación */}
        {totalPages > 1 && (
          <div className={styles.pagination}>
            <Button
              variant="outline"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(currentPage - 1)}
            >
              Anterior
            </Button>

            <span>
              Página {currentPage} de {totalPages}
            </span>

            <Button
              variant="outline"
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage(currentPage + 1)}
            >
              Siguiente
            </Button>
          </div>
        )}
      </Card>
    </div>
  );
};

export default UsersPage;