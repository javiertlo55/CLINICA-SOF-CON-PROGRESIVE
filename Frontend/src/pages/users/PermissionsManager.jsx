// Frontend/src/pages/users/PermissionsManager.jsx
import React, { useState, useEffect } from "react";
import { Card } from "../../components/common/UI/Card";
import { Button } from "../../components/common/UI/Button";
import { Input } from "../../components/common/Forms/Input";
import { Select } from "../../components/common/Forms/Select";
import Modal from "../../components/common/UI/Modal";
import Loading from "../../components/common/UI/Loading";
import permissionsService from "../../services/permissions.service";
import styles from "./users.module.css";

const PermissionsManager = () => {
  const [permissions, setPermissions] = useState([]);
  const [modules, setModules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState("create");
  const [selectedPermission, setSelectedPermission] = useState(null);
  const [formData, setFormData] = useState({
    nombre_permiso: "",
    descripcion: "",
    modulo: "",
    nivel_acceso: "lectura",
  });
  const [showCustomModule, setShowCustomModule] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [moduleFilter, setModuleFilter] = useState("all");

  const nivelAccesoOptions = [
    { value: "lectura", label: "Lectura" },
    { value: "escritura", label: "Escritura" },
    { value: "administracion", label: "Administración" },
  ];

  const predefinedModules = [
    "usuarios",
    "pacientes",
    "citas",
    "clinicas",
    "farmacia",
    "signos_vitales",
    "facturacion",
    "compras",
    "reportes",
    "auditoria",
    "configuracion",
    "dashboard",
    "system",
  ];

  useEffect(() => {
    loadData();
  }, []);

  // Frontend/src/pages/users/PermissionsManager.jsx
  const loadData = async () => {
    try {
      setLoading(true);
      const permissionsData = await permissionsService.getPermissions();

      console.log("Datos recibidos de permisos:", permissionsData); // ← Debug

      // Manejar diferentes formatos de respuesta
      let permissionsArray = [];

      if (Array.isArray(permissionsData)) {
        // Si es un array directo
        permissionsArray = permissionsData;
      } else if (permissionsData && Array.isArray(permissionsData.results)) {
        // Si es objeto con propiedad results (paginación)
        permissionsArray = permissionsData.results;
      } else if (permissionsData && Array.isArray(permissionsData.data)) {
        // Si es objeto con propiedad data
        permissionsArray = permissionsData.data;
      } else {
        // Si es otro formato, intentar convertirlo
        permissionsArray = Object.values(permissionsData || {});
      }

      setPermissions(permissionsArray);

      // Obtener módulos de permisos existentes + predefinidos
      const existingModules = permissionsArray
        .map((p) => p.modulo)
        .filter((modulo) => modulo && modulo.trim() !== "");

      const allModules = [
        ...new Set([...predefinedModules, ...existingModules]),
      ];
      setModules(allModules.sort());
    } catch (error) {
      console.error("Error loading permissions:", error);
      // Si falla, usar solo módulos predefinidos
      setModules(predefinedModules.sort());
      setPermissions([]);
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePermission = () => {
    setFormData({
      nombre_permiso: "",
      descripcion: "",
      modulo: "",
      nivel_acceso: "lectura",
    });
    setShowCustomModule(false);
    setModalType("create");
    setShowModal(true);
  };

  const handleEditPermission = (permission) => {
    setSelectedPermission(permission);
    setFormData({
      nombre_permiso: permission.nombre_permiso,
      descripcion: permission.descripcion || "",
      modulo: permission.modulo || "",
      nivel_acceso: permission.nivel_acceso || "lectura",
    });
    setShowCustomModule(false);
    setModalType("edit");
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const dataToSend = { ...formData };

      // Limpiar módulo si está vacío
      if (!dataToSend.modulo || dataToSend.modulo.trim() === "") {
        dataToSend.modulo = null;
      }

      if (modalType === "create") {
        await permissionsService.createPermission(dataToSend);
      } else {
        await permissionsService.updatePermission(
          selectedPermission.id,
          dataToSend
        );
      }

      setShowModal(false);
      loadData(); // Recargar datos
    } catch (error) {
      console.error("Error saving permission:", error);
      alert(
        "Error al guardar el permiso: " +
          (error.response?.data?.message || error.message)
      );
    }
  };

  const handleDeletePermission = async (permissionId) => {
    if (
      window.confirm(
        "¿Estás seguro de eliminar este permiso? Esta acción no se puede deshacer."
      )
    ) {
      try {
        await permissionsService.deletePermission(permissionId);
        loadData();
        alert("Permiso eliminado correctamente");
      } catch (error) {
        console.error("Error deleting permission:", error);
        alert(
          "Error al eliminar el permiso: " +
            (error.response?.data?.message || error.message)
        );
      }
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "modulo") {
      if (value === "other") {
        setShowCustomModule(true);
        setFormData((prev) => ({ ...prev, modulo: "" }));
      } else {
        setShowCustomModule(false);
        setFormData((prev) => ({ ...prev, [name]: value }));
      }
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    // La búsqueda se aplica automáticamente mediante el filtering
  };

  const handleClearFilters = () => {
    setSearchTerm("");
    setModuleFilter("all");
  };

  // Filtrar permisos
  const filteredPermissions = permissions.filter((permission) => {
    const matchesSearch =
      permission.nombre_permiso
        .toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      (permission.descripcion &&
        permission.descripcion
          .toLowerCase()
          .includes(searchTerm.toLowerCase()));

    const matchesModule =
      moduleFilter === "all" ||
      (moduleFilter === "no-module" && !permission.modulo) ||
      permission.modulo === moduleFilter;

    return matchesSearch && matchesModule;
  });

  // Obtener módulos únicos para el filtro
  const availableModules = [
    ...new Set(permissions.map((p) => p.modulo).filter((m) => m)),
  ].sort();

  if (loading) {
    return <Loading message="Cargando permisos..." />;
  }

  return (
    <div className={styles.permissionsPage}>
      <div className={styles.pageHeader}>
        <h1>Gestión de Permisos</h1>
        <Button variant="primary" onClick={handleCreatePermission}>
          + Nuevo Permiso
        </Button>
      </div>

      {/* Filtros y Búsqueda */}
      <Card className={styles.filtersCard}>
        <form onSubmit={handleSearch} className={styles.searchForm}>
          <Input
            type="text"
            placeholder="Buscar permisos..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={styles.searchInput}
          />

          <Select
            value={moduleFilter}
            onChange={(e) => setModuleFilter(e.target.value)}
            options={[
              { value: "all", label: "Todos los módulos" },
              { value: "no-module", label: "Sin módulo" },
              ...availableModules.map((module) => ({
                value: module,
                label: module.charAt(0).toUpperCase() + module.slice(1),
              })),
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
          Mostrando {filteredPermissions.length} de {permissions.length}{" "}
          permisos
        </p>
      </div>

      {/* Tabla de Permisos */}
      <Card className={styles.permissionsCard}>
        {filteredPermissions.length === 0 ? (
          <div className={styles.emptyState}>
            <p>No se encontraron permisos</p>
            {searchTerm || moduleFilter !== "all" ? (
              <Button variant="outline" onClick={handleClearFilters}>
                Limpiar filtros
              </Button>
            ) : (
              <Button variant="primary" onClick={handleCreatePermission}>
                Crear primer permiso
              </Button>
            )}
          </div>
        ) : (
          <div className={styles.tableContainer}>
            <table className={styles.permissionsTable}>
              <thead>
                <tr>
                  <th>Nombre</th>
                  <th>Descripción</th>
                  <th>Módulo</th>
                  <th>Nivel de Acceso</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {filteredPermissions.map((permission) => (
                  <tr key={permission.id}>
                    <td>
                      <strong>{permission.nombre_permiso}</strong>
                    </td>
                    <td>{permission.descripcion || "Sin descripción"}</td>
                    <td>
                      {permission.modulo ? (
                        <span className={styles.moduleBadge}>
                          {permission.modulo}
                        </span>
                      ) : (
                        <span className={styles.noModule}>Sin módulo</span>
                      )}
                    </td>
                    <td>
                      <span
                        className={`${styles.accessLevel} ${styles[permission.nivel_acceso]}`}
                      >
                        {permission.nivel_acceso}
                      </span>
                    </td>
                    <td>
                      <div className={styles.permissionActions}>
                        <Button
                          variant="outline"
                          size="small"
                          onClick={() => handleEditPermission(permission)}
                        >
                          Editar
                        </Button>
                        <Button
                          variant="outline"
                          size="small"
                          color="error"
                          onClick={() => handleDeletePermission(permission.id)}
                        >
                          Eliminar
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Modal para crear/editar permisos */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={
          modalType === "create" ? "Crear Nuevo Permiso" : "Editar Permiso"
        }
      >
        <form onSubmit={handleSubmit} className={styles.modalForm}>
          <Input
            label="Nombre del Permiso *"
            name="nombre_permiso"
            value={formData.nombre_permiso}
            onChange={handleChange}
            required
            placeholder="Ej: usuarios.view, pacientes.add"
          />

          <Input
            label="Descripción"
            name="descripcion"
            value={formData.descripcion}
            onChange={handleChange}
            as="textarea"
            rows={3}
            placeholder="Descripción del permiso..."
          />

          <Select
            label="Módulo (opcional)"
            name="modulo"
            value={showCustomModule ? "other" : formData.modulo}
            onChange={handleChange}
            options={[
              { value: "", label: "Sin módulo" },
              ...modules.map((module) => ({
                value: module,
                label: module.charAt(0).toUpperCase() + module.slice(1),
              })),
              { value: "other", label: "➕ Otro módulo..." },
            ]}
          />

          {showCustomModule && (
            <Input
              label="Nombre del nuevo módulo"
              value={formData.modulo}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, modulo: e.target.value }))
              }
              placeholder="Escribe el nombre del nuevo módulo"
            />
          )}

          <Select
            label="Nivel de Acceso *"
            name="nivel_acceso"
            value={formData.nivel_acceso}
            onChange={handleChange}
            options={nivelAccesoOptions}
            required
          />

          <div className={styles.modalActions}>
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowModal(false)}
            >
              Cancelar
            </Button>
            <Button type="submit" variant="primary">
              {modalType === "create" ? "Crear" : "Actualizar"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default PermissionsManager;
