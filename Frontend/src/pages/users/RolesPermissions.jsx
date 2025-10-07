// Frontend/src/pages/users/RolesPermissions.jsx
import React, { useState, useEffect } from 'react';
import { Card } from '../../components/common/UI/Card';
import { Button } from '../../components/common/UI/Button';
import { Input } from '../../components/common/Forms/Input';
import Modal from '../../components/common/UI/Modal';
import Loading from '../../components/common/UI/Loading';
import rolesService from '../../services/roles.service';
import styles from './users.module.css';

const RolesPermissions = () => {
  const [roles, setRoles] = useState([]);
  const [permissions, setPermissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingPermissions, setLoadingPermissions] = useState(false);
  const [selectedRole, setSelectedRole] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState(''); // 'create', 'edit', 'permissions'
  const [formData, setFormData] = useState({
    nombre_rol: '',
    descripcion: '',
    permisos: []
  });
  const [originalPermissions, setOriginalPermissions] = useState([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [rolesData, permissionsData] = await Promise.all([
        rolesService.getRoles(),
        rolesService.getPermissions()
      ]);
      
      setRoles(rolesData.results || rolesData);
      
      // Manejar diferentes formatos de permisos
      let permissionsArray = [];
      if (Array.isArray(permissionsData)) {
        permissionsArray = permissionsData;
      } else if (permissionsData.results) {
        permissionsArray = permissionsData.results;
      } else {
        // Si es objeto agrupado por módulos
        permissionsArray = Object.values(permissionsData).flat();
      }
      
      setPermissions(permissionsArray);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateRole = () => {
    setFormData({ nombre_rol: '', descripcion: '', permisos: [] });
    setOriginalPermissions([]);
    setModalType('create');
    setShowModal(true);
  };

  const handleEditRole = (role) => {
    setSelectedRole(role);
    setFormData({
      nombre_rol: role.nombre_rol,
      descripcion: role.descripcion || '',
      permisos: []
    });
    setOriginalPermissions([]);
    setModalType('edit');
    setShowModal(true);
  };

  const handleManagePermissions = async (role) => {
    try {
      setLoadingPermissions(true);
      setSelectedRole(role);
      
      // Cargar los permisos actuales del rol desde el backend
      const currentPermissions = await rolesService.getRolePermissions(role.id);
      const permissionIds = currentPermissions.map(p => p.id);
      
      setFormData({
        nombre_rol: role.nombre_rol,
        descripcion: role.descripcion || '',
        permisos: permissionIds
      });
      setOriginalPermissions(permissionIds);
      setModalType('permissions');
      setShowModal(true);
    } catch (error) {
      console.error('Error loading role permissions:', error);
      // Si falla, usar permisos vacíos
      setFormData({
        nombre_rol: role.nombre_rol,
        descripcion: role.descripcion || '',
        permisos: []
      });
      setOriginalPermissions([]);
      setModalType('permissions');
      setShowModal(true);
    } finally {
      setLoadingPermissions(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (modalType === 'create') {
        await rolesService.createRole(formData);
      } else if (modalType === 'edit') {
        await rolesService.updateRole(selectedRole.id, {
          nombre_rol: formData.nombre_rol,
          descripcion: formData.descripcion
        });
      } else if (modalType === 'permissions') {
        await handlePermissionsUpdate();
      }
      
      setShowModal(false);
      loadData(); // Recargar datos
    } catch (error) {
      console.error('Error saving role:', error);
      alert('Error al guardar: ' + (error.response?.data?.message || error.message));
    }
  };

  const handlePermissionsUpdate = async () => {
    const currentPermissions = formData.permisos;
    const originalPerms = originalPermissions || [];

    // Permisos a agregar (están en current pero no en original)
    const permissionsToAdd = currentPermissions.filter(
      id => !originalPerms.includes(id)
    );

    // Permisos a remover (están en original pero no en current)
    const permissionsToRemove = originalPerms.filter(
      id => !currentPermissions.includes(id)
    );

    // Ejecutar cambios
    if (permissionsToAdd.length > 0) {
      await rolesService.addPermissionsToRole(selectedRole.id, permissionsToAdd);
    }

    if (permissionsToRemove.length > 0) {
      await rolesService.removePermissionsFromRole(selectedRole.id, permissionsToRemove);
    }
  };

  const handlePermissionToggle = (permissionId) => {
    setFormData(prev => ({
      ...prev,
      permisos: prev.permisos.includes(permissionId)
        ? prev.permisos.filter(id => id !== permissionId)
        : [...prev.permisos, permissionId]
    }));
  };

  const handleSelectAllPermissions = () => {
    if (formData.permisos.length === permissions.length) {
      setFormData(prev => ({ ...prev, permisos: [] }));
    } else {
      setFormData(prev => ({ ...prev, permisos: permissions.map(p => p.id) }));
    }
  };

  const handleDeleteRole = async (roleId) => {
    if (window.confirm('¿Estás seguro de eliminar este rol?')) {
      try {
        await rolesService.deleteRole(roleId);
        loadData();
      } catch (error) {
        console.error('Error deleting role:', error);
        alert('Error al eliminar rol: ' + (error.response?.data?.message || error.message));
      }
    }
  };

  // Agrupar permisos por módulo para mejor visualización
  const groupPermissionsByModule = (permissions) => {
    const grouped = {};
    permissions.forEach(permission => {
      const module = permission.modulo || 'general';
      if (!grouped[module]) {
        grouped[module] = [];
      }
      grouped[module].push(permission);
    });
    return grouped;
  };

  if (loading) {
    return <Loading message="Cargando roles y permisos..." />;
  }

  const groupedPermissions = groupPermissionsByModule(permissions);

  return (
    <div className={styles.rolesPage}>
      <div className={styles.pageHeader}>
        <h1>Gestión de Roles y Permisos</h1>
        <Button variant="primary" onClick={handleCreateRole}>
          + Nuevo Rol
        </Button>
      </div>

      <div className={styles.rolesGrid}>
        {roles.map(role => (
          <Card key={role.id} className={styles.roleCard}>
            <div className={styles.roleHeader}>
              <h3>{role.nombre_rol}</h3>
              <span className={`${styles.roleStatus} ${role.estado === 'activo' ? styles.active : styles.inactive}`}>
                {role.estado || 'activo'}
              </span>
            </div>
            
            <p className={styles.roleDescription}>
              {role.descripcion || 'Sin descripción'}
            </p>

            <div className={styles.rolePermissions}>
              <h4>Permisos asignados:</h4>
              <div className={styles.permissionsList}>
                {role.permisos && Object.entries(role.permisos).slice(0, 3).map(([module, perms]) => (
                  <span key={module} className={styles.permissionBadge}>
                    {module}: {perms.join(', ')}
                  </span>
                ))}
                {role.permisos && Object.keys(role.permisos).length > 3 && (
                  <span className={styles.morePermissions}>
                    +{Object.keys(role.permisos).length - 3} más...
                  </span>
                )}
              </div>
            </div>

            <div className={styles.roleActions}>
              <Button
                variant="outline"
                size="small"
                onClick={() => handleEditRole(role)}
              >
                Editar
              </Button>
              <Button
                variant="outline"
                size="small"
                onClick={() => handleManagePermissions(role)}
                disabled={loadingPermissions}
              >
                {loadingPermissions ? 'Cargando...' : 'Permisos'}
              </Button>
              <Button
                variant="outline"
                size="small"
                color="error"
                onClick={() => handleDeleteRole(role.id)}
              >
                Eliminar
              </Button>
            </div>
          </Card>
        ))}
      </div>

      {/* Modal para crear/editar roles y permisos */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={
          modalType === 'create' ? 'Crear Nuevo Rol' :
          modalType === 'edit' ? 'Editar Rol' :
          `Gestionar Permisos - ${selectedRole?.nombre_rol}`
        }
        size={modalType === 'permissions' ? 'large' : 'medium'}
      >
        <form onSubmit={handleSubmit} className={styles.modalForm}>
          {modalType !== 'permissions' && (
            <>
              <Input
                label="Nombre del Rol *"
                name="nombre_rol"
                value={formData.nombre_rol}
                onChange={(e) => setFormData(prev => ({ ...prev, nombre_rol: e.target.value }))}
                required
              />
              <Input
                label="Descripción"
                name="descripcion"
                value={formData.descripcion}
                onChange={(e) => setFormData(prev => ({ ...prev, descripcion: e.target.value }))}
                as="textarea"
                rows={3}
              />
            </>
          )}

          {modalType === 'permissions' && (
            <div className={styles.permissionsSection}>
              <div className={styles.permissionsHeader}>
                <h4>Seleccionar Permisos ({formData.permisos.length}/{permissions.length})</h4>
                <Button
                  type="button"
                  variant="outline"
                  size="small"
                  onClick={handleSelectAllPermissions}
                >
                  {formData.permisos.length === permissions.length ? 'Deseleccionar todos' : 'Seleccionar todos'}
                </Button>
              </div>
              
              <div className={styles.permissionsContainer}>
                {Object.entries(groupedPermissions).map(([module, modulePermissions]) => (
                  <div key={module} className={styles.moduleGroup}>
                    <h5 className={styles.moduleTitle}>
                      {module.charAt(0).toUpperCase() + module.slice(1)}
                    </h5>
                    <div className={styles.modulePermissions}>
                      {modulePermissions.map(permission => (
                        <label key={permission.id} className={styles.permissionCheckbox}>
                          <input
                            type="checkbox"
                            checked={formData.permisos.includes(permission.id)}
                            onChange={() => handlePermissionToggle(permission.id)}
                          />
                          <span className={styles.permissionInfo}>
                            <strong>{permission.nombre_permiso}</strong>
                            <small className={styles.permissionLevel}>
                              {permission.nivel_acceso}
                            </small>
                            {permission.descripcion && (
                              <small className={styles.permissionDescription}>
                                {permission.descripcion}
                              </small>
                            )}
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className={styles.modalActions}>
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowModal(false)}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              variant="primary"
            >
              {modalType === 'create' ? 'Crear Rol' : 
               modalType === 'edit' ? 'Actualizar Rol' : 
               'Guardar Permisos'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default RolesPermissions;