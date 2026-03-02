const express = require('express');
const { getAuditLogs, getThreats, breakGlassAccess } = require('../controllers/adminController');
const { protect, authorizeRoles } = require('../middleware/auth');
const { logAction } = require('../middleware/auditMiddleware');

const router = express.Router();

router.use(protect);

router.get('/logs', authorizeRoles('Admin', 'Super Admin'), getAuditLogs);
router.get('/threats', authorizeRoles('Admin', 'Super Admin'), getThreats);

router.post('/emergency-access', 
  authorizeRoles('Super Admin'), 
  logAction('EMERGENCY_OVERRIDE', 'PatientRecord'), 
  breakGlassAccess
);

module.exports = router;
