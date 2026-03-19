/**
 * HIPAA Compliance Middleware
 * Implements HIPAA Security Rule requirements
 */

const crypto = require('crypto');

// Encryption key (should be in environment variables in production)
const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY || crypto.randomBytes(32);
const IV_LENGTH = 16;

/**
 * Encrypt sensitive data (PHI - Protected Health Information)
 */
const encryptPHI = (text) => {
  if (!text) return text;
  
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv('aes-256-cbc', Buffer.from(ENCRYPTION_KEY), iv);
  let encrypted = cipher.update(text);
  encrypted = Buffer.concat([encrypted, cipher.final()]);
  
  return iv.toString('hex') + ':' + encrypted.toString('hex');
};

/**
 * Decrypt sensitive data
 */
const decryptPHI = (text) => {
  if (!text || !text.includes(':')) return text;
  
  const textParts = text.split(':');
  const iv = Buffer.from(textParts.shift(), 'hex');
  const encryptedText = Buffer.from(textParts.join(':'), 'hex');
  const decipher = crypto.createDecipheriv('aes-256-cbc', Buffer.from(ENCRYPTION_KEY), iv);
  let decrypted = decipher.update(encryptedText);
  decrypted = Buffer.concat([decrypted, decipher.final()]);
  
  return decrypted.toString();
};

/**
 * Mask sensitive data for logging (HIPAA Safe Harbor method)
 */
const maskPHI = (data) => {
  if (!data) return data;
  
  const masked = { ...data };
  
  // Mask email
  if (masked.email) {
    const [username, domain] = masked.email.split('@');
    masked.email = username.substring(0, 2) + '***@' + domain;
  }
  
  // Mask phone
  if (masked.phone) {
    masked.phone = '***-***-' + masked.phone.slice(-4);
  }
  
  // Mask SSN if present
  if (masked.ssn) {
    masked.ssn = '***-**-' + masked.ssn.slice(-4);
  }
  
  // Mask address
  if (masked.address) {
    masked.address = '*** [REDACTED] ***';
  }
  
  // Mask date of birth (show only year)
  if (masked.date_of_birth) {
    const year = new Date(masked.date_of_birth).getFullYear();
    masked.date_of_birth = `${year}-**-**`;
  }
  
  return masked;
};

/**
 * HIPAA Audit Logging
 * Logs all access to PHI with required details
 */
const hipaaAuditLog = (action, resourceType) => {
  return (req, res, next) => {
    const startTime = Date.now();
    
    // Capture original send function
    const originalSend = res.send;
    
    res.send = function(data) {
      const endTime = Date.now();
      const duration = endTime - startTime;
      
      // Safely get user info with fallbacks
      const userId = req.user?.id || 'anonymous';
      const userRole = req.userPermissions?.roleName || 'unknown';
      const userEmail = req.user?.email || 'unknown';
      
      // Create audit log entry
      const auditEntry = {
        timestamp: new Date().toISOString(),
        action: action,
        resourceType: resourceType,
        userId: userId,
        userRole: userRole,
        userEmail: userEmail,
        method: req.method,
        path: req.path,
        query: maskPHI(req.query || {}),
        ip: req.ip || req.connection?.remoteAddress || 'unknown',
        userAgent: req.get('user-agent') || 'unknown',
        statusCode: res.statusCode,
        success: res.statusCode < 400,
        duration: duration,
        resourceId: req.params?.id || req.body?.id || null
      };
      
      // Log based on sensitivity
      if (res.statusCode >= 400) {
        console.error('[HIPAA AUDIT - FAILED]', JSON.stringify(auditEntry));
      } else {
        console.info('[HIPAA AUDIT - SUCCESS]', JSON.stringify(auditEntry));
      }
      
      // In production, store in secure audit database
      // storeAuditLog(auditEntry);
      
      originalSend.call(this, data);
    };
    
    next();
  };
};

/**
 * Data Minimization - Remove unnecessary PHI from response
 */
const minimizeData = (fields) => {
  return (req, res, next) => {
    const originalJson = res.json;
    
    res.json = function(data) {
      if (data && data.data) {
        // Only include specified fields
        if (Array.isArray(data.data)) {
          data.data = data.data.map(item => {
            const minimized = {};
            fields.forEach(field => {
              if (item[field] !== undefined) {
                minimized[field] = item[field];
              }
            });
            return minimized;
          });
        } else {
          const minimized = {};
          fields.forEach(field => {
            if (data.data[field] !== undefined) {
              minimized[field] = data.data[field];
            }
          });
          data.data = minimized;
        }
      }
      
      originalJson.call(this, data);
    };
    
    next();
  };
};

/**
 * Session Timeout - HIPAA requires automatic logoff
 */
const sessionTimeout = (timeoutMinutes = 15) => {
  return (req, res, next) => {
    const lastActivity = req.session?.lastActivity;
    const now = Date.now();
    
    if (lastActivity && (now - lastActivity) > (timeoutMinutes * 60 * 1000)) {
      return res.status(401).json({
        success: false,
        message: 'Session expired due to inactivity. Please login again.',
        code: 'SESSION_TIMEOUT'
      });
    }
    
    if (req.session) {
      req.session.lastActivity = now;
    }
    
    next();
  };
};

/**
 * Rate Limiting for HIPAA compliance
 */
const rateLimiter = (maxRequests = 100, windowMinutes = 15) => {
  const requests = new Map();
  
  return (req, res, next) => {
    const identifier = req.user?.id || req.ip;
    const now = Date.now();
    const windowMs = windowMinutes * 60 * 1000;
    
    if (!requests.has(identifier)) {
      requests.set(identifier, []);
    }
    
    const userRequests = requests.get(identifier);
    
    // Remove old requests outside the window
    const recentRequests = userRequests.filter(time => now - time < windowMs);
    
    if (recentRequests.length >= maxRequests) {
      console.warn(`[HIPAA SECURITY] Rate limit exceeded for user: ${identifier}`);
      return res.status(429).json({
        success: false,
        message: 'Too many requests. Please try again later.',
        code: 'RATE_LIMIT_EXCEEDED'
      });
    }
    
    recentRequests.push(now);
    requests.set(identifier, recentRequests);
    
    next();
  };
};

/**
 * Validate request origin (prevent CSRF)
 */
const validateOrigin = (req, res, next) => {
  const origin = req.get('origin');
  const allowedOrigins = [
    process.env.FRONTEND_URL,
    'http://localhost:3000',
    'http://localhost:3001'
  ];
  
  if (req.method !== 'GET' && origin && !allowedOrigins.includes(origin)) {
    console.warn(`[HIPAA SECURITY] Invalid origin: ${origin}`);
    return res.status(403).json({
      success: false,
      message: 'Invalid request origin',
      code: 'INVALID_ORIGIN'
    });
  }
  
  next();
};

/**
 * Sanitize response - Remove sensitive fields
 */
const sanitizeResponse = (sensitiveFields = []) => {
  return (req, res, next) => {
    const originalJson = res.json;
    
    res.json = function(data) {
      if (data && data.data) {
        const sanitize = (obj) => {
          if (Array.isArray(obj)) {
            return obj.map(sanitize);
          }
          
          if (obj && typeof obj === 'object') {
            const sanitized = { ...obj };
            sensitiveFields.forEach(field => {
              delete sanitized[field];
            });
            return sanitized;
          }
          
          return obj;
        };
        
        data.data = sanitize(data.data);
      }
      
      originalJson.call(this, data);
    };
    
    next();
  };
};

/**
 * Emergency Access Override (Break-the-glass)
 * Allows emergency access with enhanced logging
 */
const emergencyAccess = (req, res, next) => {
  const isEmergency = req.headers['x-emergency-access'] === 'true';
  const emergencyReason = req.headers['x-emergency-reason'];
  
  if (isEmergency) {
    console.error('[HIPAA ALERT] EMERGENCY ACCESS INVOKED', {
      timestamp: new Date().toISOString(),
      userId: req.user?.id,
      userRole: req.userPermissions?.roleName,
      reason: emergencyReason || 'No reason provided',
      path: req.path,
      ip: req.ip
    });
    
    // Grant temporary elevated access
    req.emergencyAccess = true;
    
    // In production, send alert to security team
    // sendSecurityAlert(emergencyAccessDetails);
  }
  
  next();
};

module.exports = {
  encryptPHI,
  decryptPHI,
  maskPHI,
  hipaaAuditLog,
  minimizeData,
  sessionTimeout,
  rateLimiter,
  validateOrigin,
  sanitizeResponse,
  emergencyAccess
};
