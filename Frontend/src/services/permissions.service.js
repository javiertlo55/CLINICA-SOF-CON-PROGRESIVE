// Frontend/src/services/permissions.service.js
import api from "./api";

class PermissionsService {
  // GET /api/v1/auth/permisos/ - Listar todos los permisos
  async getPermissions(params = {}) {
    try {
      const response = await api.get("/auth/permisos/", { params });
      console.log("Respuesta de permisos:", response.data); // ← Debug
      return response.data;
    } catch (error) {
      console.error("Error fetching permissions:", error);
      throw error;
    }
  }

  // GET /api/v1/auth/permisos/{id}/ - Obtener permiso específico
  async getPermissionById(id) {
    try {
      const response = await api.get(`/auth/permisos/${id}/`);
      return response.data;
    } catch (error) {
      console.error("Error fetching permission:", error);
      throw error;
    }
  }

  // POST /api/v1/auth/permisos/ - Crear nuevo permiso
  async createPermission(permissionData) {
    try {
      const response = await api.post("/auth/permisos/", permissionData);
      return response.data;
    } catch (error) {
      console.error("Error creating permission:", error);
      throw error;
    }
  }

  // PUT /api/v1/auth/permisos/{id}/ - Actualizar permiso
  async updatePermission(id, permissionData) {
    try {
      const response = await api.put(`/auth/permisos/${id}/`, permissionData);
      return response.data;
    } catch (error) {
      console.error("Error updating permission:", error);
      throw error;
    }
  }

  // DELETE /api/v1/auth/permisos/{id}/ - Eliminar permiso
  async deletePermission(id) {
    try {
      const response = await api.delete(`/auth/permisos/${id}/`);
      return response.data;
    } catch (error) {
      console.error("Error deleting permission:", error);
      throw error;
    }
  }

  // GET /api/v1/auth/permisos/modulos/ - Obtener módulos disponibles
  async getModules() {
    try {
      const response = await api.get("/auth/permisos/modulos/");
      return response.data;
    } catch (error) {
      console.error("Error fetching modules:", error);
      throw error;
    }
  }
}

export default new PermissionsService();
