/**
 * Role-Based Access Control (RBAC) Utilities
 * Frontend permission checking
 */

export interface Permission {
  id: string;
  role_id: string;
  section: string;
  can_view: boolean;
  can_edit: boolean;
  can_delete: boolean;
  is_own: boolean;
}

export interface UserPermissions {
  userId: string;
  roleId: string;
  roleName: string;
  permissions: Permission[];
}

/**
 * Check if user has permission for a section and action
 */
export const hasPermission = (
  userPermissions: UserPermissions | null,
  section: string,
  action: 'view' | 'edit' | 'delete' = 'view'
): boolean => {
  if (!userPermissions || !userPermissions.permissions) {
    return false;
  }

  // Admin has all permissions
  if (userPermissions.roleName === 'Admin') {
    return true;
  }

  const permission = userPermissions.permissions.find(
    (p) => p.section.toLowerCase() === section.toLowerCase()
  );

  if (!permission) {
    return false;
  }

  switch (action) {
    case 'view':
      return permission.can_view;
    case 'edit':
      return permission.can_edit;
    case 'delete':
      return permission.can_delete;
    default:
      return false;
  }
};

/**
 * Check if user can only access own data
 */
export const isOwnDataOnly = (
  userPermissions: UserPermissions | null,
  section: string
): boolean => {
  if (!userPermissions || !userPermissions.permissions) {
    return false;
  }

  // Admin can access all data
  if (userPermissions.roleName === 'Admin') {
    return false;
  }

  const permission = userPermissions.permissions.find(
    (p) => p.section.toLowerCase() === section.toLowerCase()
  );

  return permission?.is_own || false;
};

/**
 * Get user role name
 */
export const getUserRole = (userPermissions: UserPermissions | null): string => {
  return userPermissions?.roleName || 'Guest';
};

/**
 * Check if user is admin
 */
export const isAdmin = (userPermissions: UserPermissions | null): boolean => {
  return userPermissions?.roleName === 'Admin';
};

/**
 * Check if user is patient
 */
export const isPatient = (userPermissions: UserPermissions | null): boolean => {
  return userPermissions?.roleName === 'Patient';
};

/**
 * Check if user is doctor
 */
export const isDoctor = (userPermissions: UserPermissions | null): boolean => {
  return userPermissions?.roleName === 'Doctor';
};

/**
 * Get accessible sections for user
 */
export const getAccessibleSections = (
  userPermissions: UserPermissions | null
): string[] => {
  if (!userPermissions || !userPermissions.permissions) {
    return [];
  }

  return userPermissions.permissions
    .filter((p) => p.can_view)
    .map((p) => p.section);
};

/**
 * Filter menu items based on permissions
 */
export interface MenuItem {
  title: string;
  href: string;
  section: string;
  icon?: any;
}

export const filterMenuByPermissions = (
  menuItems: MenuItem[],
  userPermissions: UserPermissions | null
): MenuItem[] => {
  if (!userPermissions) {
    return [];
  }

  // Admin sees all menu items
  if (userPermissions.roleName === 'Admin') {
    return menuItems;
  }

  return menuItems.filter((item) =>
    hasPermission(userPermissions, item.section, 'view')
  );
};

/**
 * Validate field access based on permissions
 */
export const canAccessField = (
  userPermissions: UserPermissions | null,
  section: string,
  fieldName: string,
  sensitiveFields: string[] = []
): boolean => {
  // Check if user has view permission for section
  if (!hasPermission(userPermissions, section, 'view')) {
    return false;
  }

  // Check if field is sensitive and user is not admin
  if (sensitiveFields.includes(fieldName) && !isAdmin(userPermissions)) {
    return false;
  }

  return true;
};

/**
 * Mask sensitive data for non-admin users
 */
export const maskSensitiveData = (
  data: any,
  userPermissions: UserPermissions | null,
  sensitiveFields: string[] = ['ssn', 'password', 'password_hash']
): any => {
  if (isAdmin(userPermissions)) {
    return data;
  }

  const masked = { ...data };

  sensitiveFields.forEach((field) => {
    if (masked[field]) {
      masked[field] = '***REDACTED***';
    }
  });

  return masked;
};
