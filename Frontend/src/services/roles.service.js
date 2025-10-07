// Frontend/src/services/roles.service.js
import api from "./api";

class RolesService {
  // GET /api/v1/auth/roles/ - Listar roles
  async getRoles(params = {}) {
    try {
      const response = await api.get("/auth/roles/", { params });
      return response.data;
    } catch (error) {
      console.error("Error fetching roles:", error);
      throw error;
    }
  }

  // GET /api/v1/auth/roles/{id}/ - Obtener rol específico
  async getRoleById(id) {
    try {
      const response = await api.get(`/auth/roles/${id}/`);
      return response.data;
    } catch (error) {
      console.error("Error fetching role:", error);
      throw error;
    }
  }

  // POST /api/v1/auth/roles/ - Crear rol
  async createRole(roleData) {
    try {
      const response = await api.post("/auth/roles/", roleData);
      return response.data;
    } catch (error) {
      console.error("Error creating role:", error);
      throw error;
    }
  }

  // PUT /api/v1/auth/roles/{id}/ - Actualizar rol
  async updateRole(id, roleData) {
    try {
      const response = await api.put(`/auth/roles/${id}/`, roleData);
      return response.data;
    } catch (error) {
      console.error("Error updating role:", error);
      throw error;
    }
  }

  // DELETE /api/v1/auth/roles/{id}/ - Eliminar rol
  async deleteRole(id) {
    try {
      const response = await api.delete(`/auth/roles/${id}/`);
      return response.data;
    } catch (error) {
      console.error("Error deleting role:", error);
      throw error;
    }
  }

  // GET /api/v1/auth/permisos/ - Listar permisos
  async getPermissions() {
    try {
      const response = await api.get("/auth/permisos/");
      return response.data;
    } catch (error) {
      console.error("Error fetching permissions:", error);
      throw error;
    }
  }

  // POST /api/v1/auth/roles/{id}/asignar-permisos/ - Asignar permisos a rol
  async assignPermissionsToRole(roleId, permissions) {
    try {
      const response = await api.post(
        `/auth/roles/${roleId}/asignar-permisos/`,
        {
          permisos: permissions,
        }
      );
      return response.data;
    } catch (error) {
      console.error("Error assigning permissions:", error);
      throw error;
    }
  }

  // GET /api/v1/auth/roles/{id}/permisos/ - Obtener permisos de un rol
  async getRolePermissions(roleId) {
    try {
      const response = await api.get(`/auth/roles/${roleId}/permisos/`);
      return response.data;
    } catch (error) {
      console.error("Error fetching role permissions:", error);
      throw error;
    }
  }

  // POST /api/v1/auth/roles/{id}/permisos/ - Gestionar permisos de rol
  async manageRolePermissions(roleId, permissionIds, action = "assign") {
    try {
      const response = await api.post(`/auth/roles/${roleId}/permisos/`, {
        permiso_ids: permissionIds,
        action: action, // 'assign' o 'remove'
      });
      return response.data;
    } catch (error) {
      console.error("Error managing role permissions:", error);
      throw error;
    }
  }

  // GET /api/v1/auth/roles/{id}/usuarios/ - Obtener usuarios con este rol
  async getRoleUsers(roleId) {
    try {
      const response = await api.get(`/auth/roles/${roleId}/usuarios/`);
      return response.data;
    } catch (error) {
      console.error("Error fetching role users:", error);
      throw error;
    }
  }

  // POST /api/v1/auth/roles/{id}/permisos/ - Agregar permisos
  async addPermissionsToRole(roleId, permissionIds) {
    try {
      const response = await api.post(`/auth/roles/${roleId}/permisos/`, {
        permiso_ids: permissionIds,
        action: "assign",
      });
      return response.data;
    } catch (error) {
      console.error("Error adding permissions:", error);
      throw error;
    }
  }

  // POST /api/v1/auth/roles/{id}/permisos/ - Remover permisos
  async removePermissionsFromRole(roleId, permissionIds) {
    try {
      const response = await api.post(`/auth/roles/${roleId}/permisos/`, {
        permiso_ids: permissionIds,
        action: "remove",
      });
      return response.data;
    } catch (error) {
      console.error("Error removing permissions:", error);
      throw error;
    }
  }

  async removeRolesFromUser(userId, roleIds) {
    return this.manageUserRoles(userId, roleIds, "remove");
  }

  async manageUserRoles(userId, roleIds, action = "assign") {
    try {
      const response = await api.post(`/auth/usuarios/${userId}/roles/`, {
        role_ids: roleIds,
        action: action, // 'assign' o 'remove'
      });
      return response.data;
    } catch (error) {
      console.error("Error managing user roles:", error);
      throw error;
    }
  }
}

export default new RolesService();
