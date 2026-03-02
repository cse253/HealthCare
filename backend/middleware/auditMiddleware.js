const AuditLog = require('../models/AuditLog');

const logAction = (action, resource) => {
  return async (req, res, next) => {
    // We attach a listener to response finish so we know if the action succeeded
    res.on('finish', async () => {
      if (res.statusCode >= 200 && res.statusCode < 400) {
        try {
          const targetId = req.params.id || req.params.patientId || null;
          const reason = req.body.reason || req.headers['x-emergency-reason'] || null;

          await AuditLog.create({
            userId: req.user ? req.user._id : null,
            action,
            resource,
            targetId,
            ipAddress: req.ip || req.socket.remoteAddress,
            userAgent: req.headers['user-agent'],
            reason
          });
        } catch (error) {
          console.error('Audit Log failed:', error); // MUST NEVER BLOCK APP BUT SHOULD ALART ADMIN
        }
      }
    });
    next();
  };
};

module.exports = { logAction };
