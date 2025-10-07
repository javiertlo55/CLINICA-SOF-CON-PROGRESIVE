// Frontend/src/services/users.service.js
import api from "./api";

class UsersService {
  // GET /api/v1/auth/usuarios/ - Listar usuarios
  async getUsers(params = {}) {
    try {
      const response = await api.get("/auth/usuarios/", { params });
      return response.data;
    } catch (error) {
      console.error("Error fetching users:", error);
      throw error;
    }
  }

  // GET /api/v1/auth/usuarios/{id}/ - Obtener usuario específico
  async getUserById(id) {
    try {
      console.log("Obteniendo usuario con ID:", id); // ← Debug
      const response = await api.get(`/auth/usuarios/${id}/`);
      console.log("Respuesta de usuario:", response.data); // ← Debug
      return response.data;
    } catch (error) {
      console.error("Error fetching user:", error);
      throw error;
    }
  }

  // POST /api/v1/auth/usuarios/ - Crear usuario
  async createUser(userData) {
    try {
      const payload = {
        username: userData.username,
        email: userData.email,
        nombre_completo: userData.nombre_completo,
        id_clinica: parseInt(userData.id_clinica), //
        telefono: userData.telefono,
        especialidad: userData.especialidad || "",
        numero_colegiado: userData.numero_colegiado || "",
        password: userData.password,
        password_confirm: userData.password_confirm || userData.password,
        is_active: userData.is_active,
      };

      console.log("Payload para crear usuario:", payload);

      const response = await api.post("/auth/usuarios/", payload);
      return response.data;
    } catch (error) {
      console.error("Error creating user:", error);
      if (error.response) {
        console.error("Response data:", error.response.data);
        console.error("Response status:", error.response.status);
      }
      throw error;
    }
  }

  // PUT /api/v1/auth/usuarios/{id}/ - Actualizar usuario
  async updateUser(id, userData) {
    try {
      const payload = {
        username: userData.username,
        email: userData.email,
        nombre_completo: userData.nombre_completo,
        id_clinica: parseInt(userData.id_clinica),
        telefono: userData.telefono,
        especialidad: userData.especialidad || "",
        numero_colegiado: userData.numero_colegiado || "",
        is_active: userData.is_active,
      };

      if (userData.password && userData.password_confirm) {
        payload.password = userData.password;
        payload.password_confirm = userData.password_confirm;
      }

      console.log("Payload para actualizar usuario:", payload);

      const response = await api.put(`/auth/usuarios/${id}/`, payload);
      return response.data;
    } catch (error) {
      console.error("Error updating user:", error);
      if (error.response) {
        console.error("Response data:", error.response.data);
        console.error("Response status:", error.response.status);
      }
      throw error;
    }
  }
  // PATCH /api/v1/auth/usuarios/{id}/ - Actualizar usuario parcial
  async patchUser(id, userData) {
    try {
      const response = await api.patch(`/auth/usuarios/${id}/`, userData);
      return response.data;
    } catch (error) {
      console.error("Error patching user:", error);
      throw error;
    }
  }

  // DELETE /api/v1/auth/usuarios/{id}/ - Eliminar usuario
  async deleteUser(id) {
    try {
      const response = await api.delete(`/auth/usuarios/${id}/`);
      return response.data;
    } catch (error) {
      console.error("Error deleting user:", error);
      throw error;
    }
  }

  // POST /api/v1/auth/usuarios/{id}/toggle-status/ - Activar/desactivar
  async toggleUserStatus(userId) {
    try {
      const response = await api.post(
        `/auth/usuarios/${userId}/toggle-status/`
      );
      return response.data;
    } catch (error) {
      console.error("Error toggling user status:", error);
      throw error;
    }
  }

  // POST /api/v1/auth/usuarios/{id}/reset-password/ - Resetear contraseña
  async resetUserPassword(userId) {
    try {
      const response = await api.post(
        `/auth/usuarios/${userId}/reset-password/`
      );
      return response.data;
    } catch (error) {
      console.error("Error resetting password:", error);
      throw error;
    }
  }

  // GET /api/v1/auth/usuarios/stats/ - Estadísticas de usuarios
  async getUserStats() {
    try {
      const response = await api.get("/auth/usuarios/stats/");
      return response.data;
    } catch (error) {
      console.error("Error fetching user stats:", error);
      throw error;
    }
  }

  // Nuevo método para obtener clínicas
  async getClinicas() {
    try {
      const response = await api.get("/auth/clinicas/");
      // La API podría devolver { results: [...] } o directamente el array
      return response.data.results || response.data || [];
    } catch (error) {
      console.error("Error fetching clinics:", error);
      return []; // Devolver array vacío en caso de error
    }
  }

  // Nuevo método para obtener roles
  async getRoles() {
    try {
      const response = await api.get("/auth/roles/");
      return response.data;
    } catch (error) {
      console.error("Error fetching roles:", error);
      throw error;
    }
  }

  // GET /api/v1/auth/usuarios/{id}/roles/ - Obtener roles de un usuario (opcional, ya que vienen en el usuario)
  async getUserRoles(userId) {
    try {
      const response = await api.get(`/auth/usuarios/${userId}/roles/`);
      return response.data;
    } catch (error) {
      console.error("Error fetching user roles:", error);
      throw error;
    }
  }

  // POST /api/v1/auth/usuarios/{id}/roles/ - Gestionar roles de usuario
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

  // Funciones de conveniencia
  async assignRolesToUser(userId, roleIds) {
    return this.manageUserRoles(userId, roleIds, "assign");
  }

  async removeRolesFromUser(userId, roleIds) {
    return this.manageUserRoles(userId, roleIds, "remove");
  }
}

export default new UsersService();
