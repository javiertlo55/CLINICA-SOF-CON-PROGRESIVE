import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Card } from "../../components/common/UI/Card";
import { Button } from "../../components/common/UI/Button";
import { Input } from "../../components/common/Forms/Input";
import { Select } from "../../components/common/Forms/Select";
import Loading from "../../components/common/UI/Loading";
import usersService from "../../services/users.service";
import rolesService from "../../services/roles.service"; 
import styles from "./users.module.css";

const UserForm = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = Boolean(id);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [clinicas, setClinicas] = useState([]);
  const [roles, setRoles] = useState([]);
  const [selectedRoles, setSelectedRoles] = useState([]);
  const [user, setUser] = useState({
    username: "",
    email: "",
    nombre_completo: "",
    id_clinica: "",
    telefono: "",
    especialidad: "",
    numero_colegiado: "",
    password: "",
    password_confirm: "",
    is_active: true,
  });

  useEffect(() => {
    loadClinicas();
    loadRoles();
    if (isEdit) {
      loadUser();
    }
  }, [id]);

  const loadClinicas = async () => {
    try {
      const clinicasData = await usersService.getClinicas();
      setClinicas(clinicasData);
    } catch (error) {
      console.error("Error loading clinics:", error);
    }
  };

  const loadRoles = async () => {
    try {
      const rolesData = await rolesService.getRoles();
      // Manear tanto arrays como objetos con results
      const rolesArray = Array.isArray(rolesData)
        ? rolesData
        : rolesData.results || [];
      setRoles(rolesArray);
    } catch (error) {
      console.error("Error loading roles:", error);
    }
  };
  const loadUser = async () => {
    try {
      setLoading(true);
      const userData = await usersService.getUserById(id);

      // Cargar roles del usuario
      const userRoles = await usersService.getUserRoles(id);

      setUser({
        username: userData.username,
        email: userData.email,
        nombre_completo: userData.nombre_completo,
        id_clinica: userData.id_clinica?.id || userData.id_clinica || "",
        telefono: userData.telefono || "",
        especialidad: userData.especialidad || "",
        numero_colegiado: userData.numero_colegiado || "",
        is_active: userData.is_active,
        password: "",
        password_confirm: "",
      });

      // Establecer roles seleccionados
      setSelectedRoles(userRoles.map((role) => role.id));
    } catch (error) {
      console.error("Error loading user:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (user.password !== user.password_confirm) {
      alert("Las contraseñas no coinciden");
      return;
    }

    setSaving(true);
    try {
      const userData = { ...user };

      // Si es edición y no se cambió la password, no enviar campos de password
      if (isEdit) {
        if (!userData.password) {
          delete userData.password;
          delete userData.password_confirm;
        }
      }

      let userId;
      if (isEdit) {
        await usersService.updateUser(id, userData);
        userId = id;
      } else {
        const createdUser = await usersService.createUser(userData);
        userId = createdUser.id;
      }

      // Asignar roles al usuario
      if (selectedRoles.length > 0) {
        await usersService.assignRolesToUser(userId, selectedRoles);
      }

      navigate("/usuarios");
    } catch (error) {
      console.error("Error saving user:", error);
      alert(
        "Error al guardar el usuario: " +
          (error.response?.data?.message || error.message)
      );
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setUser((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleRoleToggle = (roleId) => {
    setSelectedRoles((prev) => {
      if (prev.includes(roleId)) {
        return prev.filter((id) => id !== roleId);
      } else {
        return [...prev, roleId];
      }
    });
  };

  const handleSelectAllRoles = () => {
    if (selectedRoles.length === roles.length) {
      setSelectedRoles([]);
    } else {
      setSelectedRoles(roles.map((role) => role.id));
    }
  };

  if (loading) {
    return <Loading message="Cargando usuario..." />;
  }

  return (
    <div className={styles.userFormPage}>
      <div className={styles.pageHeader}>
        <h1>{isEdit ? "Editar Usuario" : "Crear Usuario"}</h1>
        <Button variant="outline" onClick={() => navigate("/usuarios")}>
          ← Volver a Usuarios
        </Button>
      </div>

      <Card className={styles.formCard}>
        <form onSubmit={handleSubmit} className={styles.userForm}>
          {/* Información básica */}
          <div className={styles.formSection}>
            <h3>Información Básica</h3>

            <div className={styles.formRow}>
              <Input
                label="Username"
                name="username"
                value={user.username}
                onChange={handleChange}
                required
                disabled={isEdit}
              />
              <Input
                label="Email"
                name="email"
                type="email"
                value={user.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className={styles.formRow}>
              <Input
                label="Nombre Completo"
                name="nombre_completo"
                value={user.nombre_completo}
                onChange={handleChange}
                required
              />
              <Input
                label="Teléfono"
                name="telefono"
                value={user.telefono}
                onChange={handleChange}
              />
            </div>

            <div className={styles.formRow}>
              <Input
                label="Especialidad"
                name="especialidad"
                value={user.especialidad}
                onChange={handleChange}
              />
              <Input
                label="Número de Colegiado"
                name="numero_colegiado"
                value={user.numero_colegiado}
                onChange={handleChange}
              />
            </div>

            <div className={styles.formRow}>
              <Select
                label="Clínica"
                name="id_clinica"
                value={user.id_clinica}
                onChange={handleChange}
                required
                options={[
                  { value: "", label: "Seleccionar clínica" },
                  ...clinicas.map((clinica) => ({
                    value: clinica.id,
                    label: clinica.nombre,
                  })),
                ]}
              />
              <Select
                label="Estado"
                name="is_active"
                value={user.is_active}
                onChange={handleChange}
                options={[
                  { value: true, label: "Activo" },
                  { value: false, label: "Inactivo" },
                ]}
              />
            </div>
          </div>

          {/* Contraseñas */}
          <div className={styles.formSection}>
            <h3>Seguridad</h3>

            <div className={styles.formRow}>
              <Input
                label="Contraseña"
                name="password"
                type="password"
                value={user.password}
                onChange={handleChange}
                required={!isEdit}
                placeholder={isEdit ? "Dejar vacío para no cambiar" : ""}
              />
              <Input
                label="Confirmar Contraseña"
                name="password_confirm"
                type="password"
                value={user.password_confirm}
                onChange={handleChange}
                required={!isEdit}
              />
            </div>
          </div>

          {/* Roles */}
          <div className={styles.formSection}>
            <div className={styles.rolesHeader}>
              <h3>Roles y Permisos</h3>
              <Button
                type="button"
                variant="outline"
                size="small"
                onClick={handleSelectAllRoles}
              >
                {selectedRoles.length === roles.length
                  ? "Deseleccionar todos"
                  : "Seleccionar todos"}
              </Button>
            </div>

            {roles.length > 0 ? (
              <div className={styles.rolesGrid}>
                {roles.map((role) => (
                  <div key={role.id} className={styles.roleCard}>
                    <div className={styles.roleCardHeader}>
                      <input
                        type="checkbox"
                        id={`role-${role.id}`}
                        checked={selectedRoles.includes(role.id)}
                        onChange={() => handleRoleToggle(role.id)}
                        className={styles.roleCheckbox}
                      />
                      <label
                        htmlFor={`role-${role.id}`}
                        className={styles.roleLabel}
                      >
                        <strong>{role.nombre_rol}</strong>
                      </label>
                    </div>
                    {role.descripcion && (
                      <p className={styles.roleDescription}>
                        {role.descripcion}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className={styles.noRoles}>
                <p>No hay roles disponibles</p>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate("/roles")}
                >
                  Gestionar Roles
                </Button>
              </div>
            )}

            {selectedRoles.length > 0 && (
              <div className={styles.selectedRolesInfo}>
                <p>
                  <strong>Roles seleccionados:</strong> {selectedRoles.length}
                </p>
              </div>
            )}
          </div>

          <div className={styles.formActions}>
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate("/usuarios")}
            >
              Cancelar
            </Button>
            <Button type="submit" variant="primary" disabled={saving}>
              {saving ? "Guardando..." : isEdit ? "Actualizar" : "Crear"}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default UserForm;
