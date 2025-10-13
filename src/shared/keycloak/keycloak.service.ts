import { Injectable, NotFoundException, OnModuleInit } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import KeycloakAdminClient from 'keycloak-admin';
import UserRepresentation from 'keycloak-admin/lib/defs/userRepresentation';
import GroupRepresentation from 'keycloak-admin/lib/defs/groupRepresentation';
import RoleRepresentation from 'keycloak-admin/lib/defs/roleRepresentation';
import { UpdateGroupDto } from 'src/models/groups/update-group.dto';
import { UpdateRoleDto } from 'src/models/roles/update-role.dto';
import { UpdateUserDto } from 'src/models/users/update-user.dto';
import { CreateGroupDto } from 'src/models/groups/create-group.dto';
import { CreateRoleDto } from 'src/models/roles/create-role.dto';
import { CreateUserDto } from 'src/models/users/create-user.dto';
import { ReadPermissionDto } from 'src/models/roles/read-permission.dto';
import { ReadRolDto } from 'src/models/roles/read-rol.dto';

@Injectable()
export class KeycloakService implements OnModuleInit {
  private kcAdmin: KeycloakAdminClient;
  private realm: string;

  constructor(private readonly httpService: HttpService) {
    const baseUrl = process.env.KEYCLOAK_URL || 'http://localhost:8080';
    const realmName = process.env.KEYCLOAK_REALM || 'master';
    this.realm = realmName;
    console.log({ baseUrl, realmName });
    this.kcAdmin = new KeycloakAdminClient({ baseUrl, realmName });
  }

  async onModuleInit(): Promise<void> {
    // Autenticamos al iniciar el módulo
    await this.authAdmin();
  }

  private async authAdmin(): Promise<void> {
    try {
      /*       console.log('🔑 Attempting Keycloak authentication with:', {
        baseUrl: process.env.KEYCLOAK_URL || 'http://localhost:8080',
        realm: this.realm,
        username: process.env.KEYCLOAK_ADMIN_USERNAME || 'admin',
        clientId: process.env.KEYCLOAK_ADMIN_CLIENT_ID || 'admin-cli',
      }); */

      await this.kcAdmin.auth({
        username: process.env.KEYCLOAK_ADMIN_USERNAME || 'admin',
        password: process.env.KEYCLOAK_ADMIN_PASSWORD || 'admin',
        grantType: 'password',
        clientId: process.env.KEYCLOAK_ADMIN_CLIENT_ID || 'admin-cli',
      });

      console.log('✅ Keycloak authentication successful');
    } catch (err: unknown) {
      console.error('❌ Keycloak authentication error details:', {
        error: err,
        config: {
          baseUrl: process.env.KEYCLOAK_URL,
          realm: this.realm,
          username: process.env.KEYCLOAK_ADMIN_USERNAME,
          clientId: process.env.KEYCLOAK_ADMIN_CLIENT_ID,
        },
      });
      const message = err instanceof Error ? err.message : String(err);
      throw new Error(`❌ Keycloak authentication failed: ${message}`);
    }
  }

  // 🔹 USUARIOS
  //#region users
  async createUser(dto: CreateUserDto): Promise<{ id?: string; username: string; email: string }> {
    await this.authAdmin();
    const user = await this.kcAdmin.users.create({
      realm: this.realm,
      username: dto.username,
      email: dto.email,
      enabled: true,
      firstName: dto.firstName ?? '',
      lastName: dto.lastName ?? '',
      credentials: [{ type: 'password', value: dto.password, temporary: false }],
    });
    return { id: user.id, username: dto.username, email: dto.email };
  }

  async getUsers(): Promise<Partial<UserRepresentation>[]> {
    await this.authAdmin();
    const users = await this.kcAdmin.users.find({ realm: this.realm });
    console.log({ realm: this.realm });
    return users.map(u => ({
      id: u.id,
      username: u.username,
      email: u.email,
      enabled: u.enabled,
      attributes: u.attributes,
    }));
  }

  async getUserById(userId: string): Promise<Partial<UserRepresentation>> {
    await this.authAdmin();
    const user = await this.kcAdmin.users.findOne({ id: userId, realm: this.realm });
    if (!user) throw new NotFoundException(`User with ID ${userId} not found`);
    return user;
  }

  async updateUser(userId: string, dto: UpdateUserDto): Promise<{ message: string }> {
    await this.authAdmin();
    await this.kcAdmin.users.update({ id: userId, realm: this.realm }, dto);
    return { message: 'User updated successfully' };
  }

  async deleteUser(userId: string): Promise<{ message: string }> {
    await this.authAdmin();
    await this.kcAdmin.users.del({ id: userId, realm: this.realm });
    return { message: 'User deleted successfully' };
  }
  //#endregion users
  // 🔹 ROLES
  //#region roles
  async createRole(dto: CreateRoleDto): Promise<{ message: string }> {
    await this.authAdmin();
    await this.kcAdmin.roles.create({ realm: this.realm, name: dto.name });
    return { message: 'Role created successfully' };
  }

  async getRoles(): Promise<ReadRolDto[]> {
    await this.authAdmin();
    return (await this.kcAdmin.roles.find({ realm: this.realm })).map((r, index) => ({
      Id_rol: this.stringToNumber(r.id) || index + 1, // Convertir string a number o usar índice
      Nombre: r.name,
    }));
  }

  // Helper para convertir string ID a number
  private stringToNumber(id: string | undefined): number | undefined {
    if (!id) return undefined;
    // Usar hash del string para generar un número consistente
    let hash = 0;
    for (let i = 0; i < id.length; i++) {
      const char = id.charCodeAt(i);
      hash = (hash << 5) - hash + char;
      hash = hash & hash; // Convertir a 32-bit integer
    }
    return Math.abs(hash);
  }

  // Helper para encontrar rol por ID numérico
  private async findRoleByNumericId(numericId: number): Promise<RoleRepresentation | null> {
    const allRoles = await this.kcAdmin.roles.find({ realm: this.realm });
    return allRoles.find(role => this.stringToNumber(role.id) === numericId) || null;
  }

  async updateRole(id: number, nombre: string): Promise<{ message: string }> {
    await this.authAdmin();

    // Encontrar el rol por ID numérico
    const role = await this.findRoleByNumericId(id);
    if (!role || !role.id) {
      throw new NotFoundException(`Role with numeric ID ${id} not found`);
    }

    await this.kcAdmin.roles.updateById(
      { realm: this.realm, id: role.id }, // Usar el ID string original de Keycloak
      { name: nombre },
    );
    return { message: 'Role updated successfully' };
  }

  async deleteRole(id: number): Promise<{ message: string }> {
    await this.authAdmin();

    // Encontrar el rol por ID numérico
    const role = await this.findRoleByNumericId(id);
    if (!role || !role.id) {
      throw new NotFoundException(`Role with numeric ID ${id} not found`);
    }

    await this.kcAdmin.roles.delById({ realm: this.realm, id: role.id }); // Usar el ID string original
    return { message: 'Role deleted successfully' };
  }
  //#endregion roles

  // 🔹 GRUPOS
  //#region group
  async createGroup(dto: CreateGroupDto): Promise<{ message: string; id?: string }> {
    await this.authAdmin();
    const group = await this.kcAdmin.groups.create({
      realm: this.realm,
      name: dto.name,
      attributes: { description: [dto.description || ''] },
    });

    if (dto.roles?.length) {
      const allRoles = await this.kcAdmin.roles.find({ realm: this.realm });
      const roleNames = dto.roles.map(r => r.name).filter((n): n is string => Boolean(n));

      const rolesToAssign = allRoles
        .filter((r): r is RoleRepresentation & { id: string; name: string } => Boolean(r.id && r.name && roleNames.includes(r.name)))
        .map(r => ({ id: r.id, name: r.name }));

      if (group.id && rolesToAssign.length > 0) {
        await this.kcAdmin.groups.addRealmRoleMappings({
          id: group.id,
          realm: this.realm,
          roles: rolesToAssign,
        });
      }
    }

    return { message: 'Group created successfully', id: group.id };
  }

  async getGroups(): Promise<(GroupRepresentation & { roles: RoleRepresentation[] })[]> {
    await this.authAdmin();
    const groups = await this.kcAdmin.groups.find({ realm: this.realm });

    const groupsWithRoles = await Promise.all(
      groups.map(async g => {
        if (!g.id) return { ...g, roles: [] };
        try {
          const roles = await this.kcAdmin.groups.listRealmRoleMappings({
            id: g.id,
            realm: this.realm,
          });
          return { ...g, roles };
        } catch {
          return { ...g, roles: [] };
        }
      }),
    );

    return groupsWithRoles;
  }

  async updateGroup(groupId: string, dto: UpdateGroupDto): Promise<{ message: string }> {
    await this.authAdmin();
    await this.kcAdmin.groups.update({ id: groupId, realm: this.realm }, dto);
    return { message: 'Group updated successfully' };
  }

  async deleteGroup(groupId: string): Promise<{ message: string }> {
    await this.authAdmin();
    await this.kcAdmin.groups.del({ id: groupId, realm: this.realm });
    return { message: 'Group deleted successfully' };
  }
  //#endregion group

  // 🔹 PERMISOS (roles finos)
  /**
   * Helpers para composites
   */
  private async getRoleByNameOrThrow(roleName: string) {
    const role = await this.kcAdmin.roles.findOneByName({ realm: this.realm, name: roleName });
    if (!role || !role.id) throw new NotFoundException(`Role ${roleName} not found`);
    return role as RoleRepresentation & { id: string; name: string };
  }

  // helper: obtener token admin directamente con HttpService
  private async fetchAdminToken(): Promise<string> {
    const baseUrl = process.env.KEYCLOAK_URL || 'http://localhost:8080';
    const tokenUrl = `${baseUrl}/realms/${this.realm}/protocol/openid-connect/token`;
    const params = new URLSearchParams();
    params.append('grant_type', 'password');
    params.append('client_id', process.env.KEYCLOAK_ADMIN_CLIENT_ID || 'admin-cli');
    params.append('username', process.env.KEYCLOAK_ADMIN_USERNAME || 'admin');
    params.append('password', process.env.KEYCLOAK_ADMIN_PASSWORD || 'admin');

    const resp = await firstValueFrom(
      this.httpService.post(tokenUrl, params.toString(), {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      }),
    );

    const data = resp.data;
    if (!data || !data.access_token) throw new Error('Failed to obtain admin token');
    return data.access_token;
  }

  private async listCompositesOfRole(roleId: string): Promise<ReadPermissionDto[]> {
    const baseUrl = process.env.KEYCLOAK_URL || 'http://localhost:8080';
    const url = `${baseUrl}/admin/realms/${this.realm}/roles-by-id/${roleId}/composites`;
    const token = await this.fetchAdminToken();

    const resp = await firstValueFrom(
      this.httpService.get(url, {
        headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
      }),
    );

    const composites = resp.data;

    // Mapear a ReadPermissionDto con IDs numéricos
    return Array.isArray(composites)
      ? composites.map((composite: any, index: number) => ({
          id: this.stringToNumber(composite.id) || index + 1, // Convertir a number
          name: composite.name || composite.description,
        }))
      : [];
  }

  private async isComposite(parentId: string, childId: string): Promise<boolean> {
    const composites = await this.listCompositesOfRole(parentId);
    const childNumericId = this.stringToNumber(childId);
    return composites.some((c: any) => c.id === childNumericId);
  }

  /**
   * Crea un rol que representará un permiso fino (p. ej. "Equipo:Consultar")
   * y lo añade como composite al rol padre indicado.
   */
  async createPermissionRole(parentRoleName: string, roleName: string): Promise<{ message: string; id?: string }> {
    await this.authAdmin();

    try {
      // 1. Obtener o verificar el rol padre
      const parent = await this.getRoleByNameOrThrow(parentRoleName);
      if (!parent.id) {
        throw new Error(`Parent role ${parentRoleName} has no ID`);
      }

      // 2. Crear el rol hijo (permiso) si no existe
      let childRole = await this.kcAdmin.roles
        .findOneByName({
          realm: this.realm,
          name: roleName,
        })
        .catch(() => null);

      if (!childRole) {
        await this.kcAdmin.roles.create({
          realm: this.realm,
          name: roleName,
          description: `Permission: ${roleName}`,
          composite: false, // Los permisos no son composite
        });

        childRole = await this.kcAdmin.roles.findOneByName({
          realm: this.realm,
          name: roleName,
        });
      }

      if (!childRole?.id) {
        throw new Error(`Failed to create or find permission role ${roleName}`);
      }

      // 3. Verificar si ya es composite del padre
      const composites = await this.listCompositesOfRole(parent.id);
      const isAlreadyComposite = composites.some(c => c.name === roleName);

      if (isAlreadyComposite) {
        return {
          message: `Permission ${roleName} is already assigned to role ${parentRoleName}`,
          id: childRole.id,
        };
      }

      // 4. Añadir como composite usando la API REST de Keycloak
      const baseUrl = process.env.KEYCLOAK_URL || 'http://localhost:8080';
      const url = `${baseUrl}/admin/realms/${this.realm}/roles-by-id/${parent.id}/composites`;
      const token = await this.fetchAdminToken();

      await firstValueFrom(
        this.httpService.post(url, [{ id: childRole.id, name: roleName }], {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }),
      );

      return {
        message: `Permission role ${roleName} created and added as composite to ${parentRoleName}`,
        id: childRole.id,
      };
    } catch (error) {
      throw new Error(`Failed to create permission role: ${error.message}`);
    }
  }

  async getAllPermission(): Promise<ReadPermissionDto[]> {
    await this.authAdmin();
    const allRoles = await this.kcAdmin.roles.find({ realm: this.realm });
    const compositeRoles = allRoles.filter(role => role.composite);
    const componentRoleIds = new Set<number>(); // Cambiar a Set<number>

    // Obtener todos los IDs de roles que son componentes de algún composite
    for (const compositeRole of compositeRoles) {
      if (compositeRole.id) {
        const components = await this.listCompositesOfRole(compositeRole.id);
        components.forEach(component => {
          if (component.id) {
            componentRoleIds.add(component.id); // Ya es number
          }
        });
      }
    }

    // Filtrar roles que son componentes y mapear a ReadPermissionDto
    return allRoles
      .filter((role, index) => {
        const numericId = this.stringToNumber(role.id) || index + 1;
        return componentRoleIds.has(numericId);
      })
      .map((role, index) => ({
        id: this.stringToNumber(role.id) || index + 1, // Convertir a number
        name: role.name || role.description || undefined,
      }));
  }

  /**
   * Lista los permisos (composites) de un rol padre.
   */
  async getPermissionRoles(parentRoleName: string): Promise<ReadPermissionDto[]> {
    await this.authAdmin();
    const parent = await this.getRoleByNameOrThrow(parentRoleName);
    return this.listCompositesOfRole(parent.id);
  }

  /**
   * Obtiene un permiso por nombre dentro de un rol padre.
   */
  async getPermissionRoleByName(parentRoleName: string, roleName: string): Promise<ReadPermissionDto> {
    await this.authAdmin();
    const parent = await this.getRoleByNameOrThrow(parentRoleName);
    const composites = await this.listCompositesOfRole(parent.id);
    const found = composites.find((c: any) => c.name === roleName);
    if (!found) throw new NotFoundException(`Permission role ${roleName} not found under parent ${parentRoleName}`);
    return found; // Ya es ReadPermissionDto con id numérico
  }

  /**
   * Actualiza un permiso (por nombre) que debe ser composite de un rol padre.
   */
  async updatePermissionRole(parentRoleName: string, roleName: string, dto: Partial<CreateRoleDto | UpdateRoleDto>): Promise<{ message: string }> {
    await this.authAdmin();
    const parent = await this.getRoleByNameOrThrow(parentRoleName);

    const allRoles = await this.kcAdmin.roles.find({ realm: this.realm });
    const child = allRoles.find(r => r.name === roleName);
    if (!child || !child.id) throw new NotFoundException(`Permission role ${roleName} not found`);
    const isComp = await this.isComposite(parent.id, child.id);
    if (!isComp) throw new NotFoundException(`Permission role ${roleName} is not assigned to parent ${parentRoleName}`);

    await this.kcAdmin.roles.updateByName({ realm: this.realm, name: roleName }, dto);
    return { message: 'Permission role updated successfully' };
  }
  async assignPermissionsToRoleByNames(roleName: string, permissionNames: string[]): Promise<{ message: string }> {
    await this.authAdmin();

    // Obtener el rol padre
    const parentRole = await this.getRoleByNameOrThrow(roleName);

    // Obtener todos los roles/permisos disponibles
    const allRoles = await this.kcAdmin.roles.find({ realm: this.realm });

    // Filtrar los permisos que existen por sus nombres
    const permissionsToAssign = allRoles
      .filter(role => role.id && role.name && permissionNames.includes(role.name))
      .map(role => ({ id: role.id as string, name: role.name as string }));

    if (permissionsToAssign.length === 0) {
      return { message: 'No se encontraron permisos válidos para asignar' };
    }

    const baseUrl = process.env.KEYCLOAK_URL || 'http://localhost:8080';
    const token = await this.fetchAdminToken();

    try {
      // 1. Obtener los composites actuales del rol
      const currentComposites = await this.listCompositesOfRole(parentRole.id);

      // 2. Si hay composites existentes, removerlos todos
      if (currentComposites.length > 0) {
        const removeUrl = `${baseUrl}/admin/realms/${this.realm}/roles-by-id/${parentRole.id}/composites`;
        await firstValueFrom(
          this.httpService.delete(removeUrl, {
            headers: {
              Authorization: `Bearer ${token}`,
              'Content-Type': 'application/json',
            },
            data: currentComposites.map(comp => ({
              id: comp.id,
              name: comp.name,
            })),
          }),
        );
      }

      // 3. Asignar los nuevos permisos como composites
      const addUrl = `${baseUrl}/admin/realms/${this.realm}/roles-by-id/${parentRole.id}/composites`;
      await firstValueFrom(
        this.httpService.post(addUrl, permissionsToAssign, {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }),
      );

      return {
        message: `Permisos asignados al rol ${roleName}. Se asignaron ${permissionsToAssign.length} permisos.`,
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      throw new Error(`Error al asignar permisos al rol: ${errorMessage}`);
    }
  }
  /**
   * Elimina un permiso por nombre que debe ser composite de un rol padre.
   * Se quita la relación composite y se elimina el role hijo.
   */
  async deletePermissionRole(parentRoleName: string, roleName: string): Promise<{ message: string }> {
    await this.authAdmin();
    const parent = await this.getRoleByNameOrThrow(parentRoleName);

    const allRoles = await this.kcAdmin.roles.find({ realm: this.realm });
    const child = allRoles.find(r => r.name === roleName);
    if (!child || !child.id) throw new NotFoundException(`Permission role ${roleName} not found`);

    const isComp = await this.isComposite(parent.id, child.id);
    if (!isComp) throw new NotFoundException(`Permission role ${roleName} is not assigned to parent ${parentRoleName}`);

    // quitar mapping composite del padre usando HttpService (axios)
    const baseUrl = process.env.KEYCLOAK_URL || 'http://localhost:8080';
    const url = `${baseUrl}/admin/realms/${this.realm}/roles-by-id/${parent.id}/composites`;
    const token = await this.fetchAdminToken();

    await firstValueFrom(
      this.httpService.delete(url, {
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        data: [{ id: child.id, name: roleName }],
      }),
    );

    // eliminar role hijo
    await this.kcAdmin.roles.delByName({ realm: this.realm, name: roleName });

    return { message: 'Permission role removed from parent and deleted' };
  }

  /**
   * Asigna uno o varios permisos (roles finos) a un usuario.
   * roleNames: ['user:create', 'user:edit']
   */
  async assignPermissionRolesToUser(userId: string, roleNames: string[]): Promise<{ message: string }> {
    await this.authAdmin();
    const allRoles = await this.kcAdmin.roles.find({ realm: this.realm });
    const rolesToAssign = allRoles.filter(r => r.id && r.name && roleNames.includes(r.name)).map(r => ({ id: r.id as string, name: r.name as string }));
    if (rolesToAssign.length === 0) return { message: 'No matching permission roles found to assign' };
    await this.kcAdmin.users.addRealmRoleMappings({
      id: userId,
      realm: this.realm,
      roles: rolesToAssign,
    });
    return { message: 'Permission roles assigned to user' };
  }

  /**
   * Quita uno o varios permisos (roles finos) de un usuario.
   */
  async removePermissionRolesFromUser(userId: string, roleNames: string[]): Promise<{ message: string }> {
    await this.authAdmin();
    const allRoles = await this.kcAdmin.roles.find({ realm: this.realm });
    const rolesToRemove = allRoles.filter(r => r.id && r.name && roleNames.includes(r.name)).map(r => ({ id: r.id as string, name: r.name as string }));
    if (rolesToRemove.length === 0) return { message: 'No matching permission roles found to remove' };
    await this.kcAdmin.users.delRealmRoleMappings({
      id: userId,
      realm: this.realm,
      roles: rolesToRemove,
    });
    return { message: 'Permission roles removed from user' };
  }

  /**
   * Asigna permisos (roles finos) a un grupo.
   */
  async assignPermissionRolesToGroup(groupId: string, roleNames: string[]): Promise<{ message: string }> {
    await this.authAdmin();
    const allRoles = await this.kcAdmin.roles.find({ realm: this.realm });
    const rolesToAssign = allRoles.filter(r => r.id && r.name && roleNames.includes(r.name)).map(r => ({ id: r.id as string, name: r.name as string }));
    if (rolesToAssign.length === 0) return { message: 'No matching permission roles found to assign to group' };
    await this.kcAdmin.groups.addRealmRoleMappings({
      id: groupId,
      realm: this.realm,
      roles: rolesToAssign,
    });
    return { message: 'Permission roles assigned to group' };
  }

  /**
   * Quita permisos (roles finos) de un grupo.
   */
  async removePermissionRolesFromGroup(groupId: string, roleNames: string[]): Promise<{ message: string }> {
    await this.authAdmin();
    const allRoles = await this.kcAdmin.roles.find({ realm: this.realm });
    const rolesToRemove = allRoles.filter(r => r.id && r.name && roleNames.includes(r.name)).map(r => ({ id: r.id as string, name: r.name as string }));
    if (rolesToRemove.length === 0) return { message: 'No matching permission roles found to remove from group' };
    await this.kcAdmin.groups.delRealmRoleMappings({
      id: groupId,
      realm: this.realm,
      roles: rolesToRemove,
    });
    return { message: 'Permission roles removed from group' };
  }

  /**
   * Lista permisos asignados a un usuario.
   */
  async listPermissionRolesForUser(userId: string): Promise<RoleRepresentation[]> {
    await this.authAdmin();
    return this.kcAdmin.users.listRealmRoleMappings({ id: userId, realm: this.realm });
  }

  /**
   * Lista permisos asignados a un grupo.
   */
  async listPermissionRolesForGroup(groupId: string): Promise<RoleRepresentation[]> {
    await this.authAdmin();
    return this.kcAdmin.groups.listRealmRoleMappings({ id: groupId, realm: this.realm });
  }

  /**
   * Comprueba si un usuario tiene un permiso (rol fino).
   * Devuelve true si tiene directamente ese rol.
   * Nota: si usas composite roles (p. ej. admin que incluye otros roles), conviene gestionar/comprobar composites en Keycloak o expandir la comprobación aquí.
   */
  async userHasPermission(userId: string, permissionRoleName: string): Promise<boolean> {
    await this.authAdmin();
    const userRoles = await this.kcAdmin.users.listRealmRoleMappings({ id: userId, realm: this.realm });
    return userRoles.some(r => r.name === permissionRoleName);
  }
  //#region auth
  /**
   * Inicia sesión con credenciales de usuario y obtiene token JWT
   */
  async loginUser(
    username: string,
    password: string,
  ): Promise<{
    access_token: string;
    refresh_token: string;
    token_type: string;
    expires_in: number;
  }> {
    const baseUrl = process.env.KEYCLOAK_URL || 'http://localhost:8080';
    const tokenUrl = `${baseUrl}/realms/${this.realm}/protocol/openid-connect/token`;

    const params = new URLSearchParams();
    params.append('grant_type', 'password');
    params.append('client_id', process.env.KEYCLOAK_CLIENT_ID || 'admin-cli');
    params.append('username', username);
    params.append('password', password);

    try {
      const response = await firstValueFrom(
        this.httpService.post(tokenUrl, params.toString(), {
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        }),
      );

      return {
        access_token: response.data.access_token,
        refresh_token: response.data.refresh_token,
        token_type: response.data.token_type || 'Bearer',
        expires_in: response.data.expires_in || 3600,
      };
    } catch (error: any) {
      const errorMessage = error.response?.data?.error_description || error.response?.data?.error || 'Invalid credentials';
      throw new Error(`Login failed: ${errorMessage}`);
    }
  }

  /**
   * Valida un token JWT y extrae información del usuario
   */
  async validateToken(token: string): Promise<{
    userId: string;
    username: string;
    email?: string;
    roles: string[];
    permissions: any;
  }> {
    const baseUrl = process.env.KEYCLOAK_URL || 'http://localhost:8080';
    const introspectUrl = `${baseUrl}/realms/${this.realm}/protocol/openid-connect/token/introspect`;

    const params = new URLSearchParams();
    params.append('token', token);
    params.append('client_id', process.env.KEYCLOAK_CLIENT_ID || 'admin-cli');

    try {
      const response = await firstValueFrom(
        this.httpService.post(introspectUrl, params.toString(), {
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        }),
      );

      const tokenInfo = response.data;

      if (!tokenInfo.active) {
        throw new Error('Token is not active or has expired');
      }

      return {
        userId: tokenInfo.sub,
        username: tokenInfo.preferred_username || tokenInfo.username,
        email: tokenInfo.email,
        roles: tokenInfo.realm_access?.roles || [],
        permissions: tokenInfo.resource_access || {},
      };
    } catch (error: any) {
      throw new Error(`Token validation failed: ${error.message}`);
    }
  }

  /**
   * Refresca un token JWT usando refresh_token
   */
  async refreshToken(refreshToken: string): Promise<{
    access_token: string;
    refresh_token: string;
    token_type: string;
    expires_in: number;
  }> {
    const baseUrl = process.env.KEYCLOAK_URL || 'http://localhost:8080';
    const tokenUrl = `${baseUrl}/realms/${this.realm}/protocol/openid-connect/token`;

    const params = new URLSearchParams();
    params.append('grant_type', 'refresh_token');
    params.append('client_id', process.env.KEYCLOAK_CLIENT_ID || 'admin-cli');
    params.append('refresh_token', refreshToken);

    try {
      const response = await firstValueFrom(
        this.httpService.post(tokenUrl, params.toString(), {
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        }),
      );

      return {
        access_token: response.data.access_token,
        refresh_token: response.data.refresh_token,
        token_type: response.data.token_type || 'Bearer',
        expires_in: response.data.expires_in || 3600,
      };
    } catch (error: any) {
      const errorMessage = error.response?.data?.error_description || error.response?.data?.error || 'Invalid refresh token';
      throw new Error(`Token refresh failed: ${errorMessage}`);
    }
  }

  //#endregion

  /**
   * Busca un rol por nombre y retorna null si no existe
   */
  async findRoleByName(roleName: string): Promise<RoleRepresentation | null> {
    await this.authAdmin();
    try {
      const role = await this.kcAdmin.roles.findOneByName({ realm: this.realm, name: roleName });
      return role || null;
    } catch (error) {
      console.error(`Error finding role by name: ${error.message}`);
      return null;
    }
  }

  /**
   * Verifica si un rol existe
   */
  async roleExists(roleName: string): Promise<boolean> {
    const role = await this.findRoleByName(roleName);
    return role !== null;
  }
}
