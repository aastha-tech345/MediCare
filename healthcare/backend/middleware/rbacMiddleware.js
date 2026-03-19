const { supabase } = require('../config/supabase');

/**
 * RBAC Middleware - Role-Based Access Control
 * Implements HIPAA-compliant access control
 */

// Get user role and permissions
const getUserPermissions = async (userId) => {
  try {
    // Use service role key to bypass RLS
    const { createClient } = require('@supabase/supabase-js');
    const supabaseAdmin = createClient(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY
    );

    // Get user profile with role
    let { data: profile, error: profileError } = await supabaseAdmin
      .from('profiles')
      .select(`
        id,
        role_id,
        roles (
          id,
          name,
          description
        )
      `)
      .eq('id', userId)
      .single();

    // If profile doesn't exist, create one with default Staff role
    if (profileError || !profile) {
      console.log(`Creating profile for user ${userId}...`);
      
      // Get Staff role (default role)
      const { data: staffRole } = await supabaseAdmin
        .from('roles')
        .select('id, name')
        .eq('name', 'Staff')
        .single();

      if (staffRole) {
        // Create profile with Staff role using service role key (bypasses RLS)
        const { data: newProfile, error: createError } = await supabaseAdmin
          .from('profiles')
          .insert([{ id: userId, role_id: staffRole.id }])
          .select(`
            id,
            role_id,
            roles (
              id,
              name,
              description
            )
          `)
          .single();

        if (!createError && newProfile) {
          profile = newProfile;
          console.log(`✓ Created profile for user ${userId} with Staff role`);
        } else {
          console.error('Error creating profile:', createError);
          return null;
        }
      } else {
        console.error('Staff role not found. Please run setup script.');
        return null;
      }
    }

    // If profile exists but has no role, assign Staff role
    if (profile && !profile.role_id) {
      console.log(`Assigning default role to user ${userId}...`);
      
      const { data: staffRole } = await supabaseAdmin
        .from('roles')
        .select('id, name')
        .eq('name', 'Staff')
        .single();

      if (staffRole) {
        const { error: updateError } = await supabaseAdmin
          .from('profiles')
          .update({ role_id: staffRole.id })
          .eq('id', userId);

        if (!updateError) {
          profile.role_id = staffRole.id;
          profile.roles = staffRole;
          console.log(`✓ Assigned Staff role to user ${userId}`);
        }
      }
    }

    // Get permissions for the role
    const { data: permissions, error: permError } = await supabaseAdmin
      .from('permissions')
      .select('*')
      .eq('role_id', profile.role_id);

    if (permError) {
      console.error('Error fetching permissions:', permError);
      return null;
    }

    return {
      userId: profile.id,
      roleId: profile.role_id,
      roleName: profile.roles?.name,
      permissions: permissions || []
    };
  } catch (error) {
    console.error('Error fetching user permissions:', error);
    return null;
  }
};

// Check if user has permission for a section
const hasPermission = (userPermissions, section, action = 'view') => {
  if (!userPermissions || !userPermissions.permissions) {
    return false;
  }

  // Admin has all permissions
  if (userPermissions.roleName === 'Admin') {
    return true;
  }

  const permission = userPermissions.permissions.find(
    p => p.section.toLowerCase() === section.toLowerCase()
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

// Middleware to check authentication
const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    const token = authHeader.substring(7);

    // Verify token with Supabase
    const { createClient } = require('@supabase/supabase-js');
    const supabaseClient = createClient(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_ANON_KEY,
      {
        global: {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      }
    );

    const { data: { user }, error } = await supabaseClient.auth.getUser();

    if (error || !user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired token'
      });
    }

    // Get user permissions
    const userPermissions = await getUserPermissions(user.id);
    console.log("astha",userPermissions)
    if (!userPermissions) {
      return res.status(403).json({
        success: false,
        message: 'User permissions not found. Please contact administrator to set up roles and permissions.',
        hint: 'Run: node scripts/setupRolesAndPermissions.js'
      });
    }

    // Attach user and permissions to request
    req.user = user;
    req.userPermissions = userPermissions;

    next();
  } catch (error) {
    console.error('Authentication error:', error);
    res.status(500).json({
      success: false,
      message: 'Authentication failed'
    });
  }
};

// Middleware to check specific permission
const checkPermission = (section, action = 'view') => {
  return async (req, res, next) => {
    try {
      if (!req.userPermissions) {
        return res.status(403).json({
          success: false,
          message: 'Access denied: No permissions found'
        });
      }

      const allowed = hasPermission(req.userPermissions, section, action);

      if (!allowed) {
        // HIPAA Audit Log
        console.warn(`[HIPAA AUDIT] Access denied - User: ${req.user.id}, Role: ${req.userPermissions.roleName}, Section: ${section}, Action: ${action}`);
        
        return res.status(403).json({
          success: false,
          message: `Access denied: You don't have permission to ${action} ${section}`
        });
      }

      // HIPAA Audit Log - Success
      console.info(`[HIPAA AUDIT] Access granted - User: ${req.user.id}, Role: ${req.userPermissions.roleName}, Section: ${section}, Action: ${action}`);

      next();
    } catch (error) {
      console.error('Permission check error:', error);
      res.status(500).json({
        success: false,
        message: 'Permission check failed'
      });
    }
  };
};

// Middleware to check if user can access own data only
const checkOwnDataAccess = (resourceType) => {
  return async (req, res, next) => {
    try {
      const { userPermissions, user } = req;

      // Admin can access all data
      if (userPermissions.roleName === 'Admin') {
        return next();
      }

      // Check if permission has is_own flag
      const permission = userPermissions.permissions.find(
        p => p.section.toLowerCase() === resourceType.toLowerCase()
      );

      if (!permission || !permission.is_own) {
        return next(); // No restriction
      }

      // For patients, check if accessing own data
      if (userPermissions.roleName === 'Patient') {
        const { data: patient } = await supabase
          .from('patients')
          .select('id')
          .eq('user_id', user.id)
          .single();

        if (patient) {
          req.patientId = patient.id;
        }
      }

      next();
    } catch (error) {
      console.error('Own data access check error:', error);
      res.status(500).json({
        success: false,
        message: 'Access check failed'
      });
    }
  };
};

// HIPAA Audit Logger
const auditLog = (action, resourceType) => {
  return (req, res, next) => {
    const originalSend = res.send;
    
    res.send = function(data) {
      // Log after response
      const logData = {
        timestamp: new Date().toISOString(),
        userId: req.user?.id,
        userRole: req.userPermissions?.roleName,
        action: action,
        resourceType: resourceType,
        method: req.method,
        path: req.path,
        ip: req.ip,
        statusCode: res.statusCode,
        success: res.statusCode < 400
      };

      console.info('[HIPAA AUDIT LOG]', JSON.stringify(logData));
      
      originalSend.call(this, data);
    };

    next();
  };
};

module.exports = {
  authenticate,
  checkPermission,
  checkOwnDataAccess,
  getUserPermissions,
  hasPermission,
  auditLog
};
