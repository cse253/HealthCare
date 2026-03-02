const PatientRecord = require('../models/PatientRecord');

const authorizeDoctorForPatient = async (req, res, next) => {
  if (req.user.role !== 'Doctor') return next(); // Skip if not doctor (Admin override handled elsewhere)
  const patientId = req.params.patientId || req.body.patientId;
  if (!patientId) return res.status(400).json({ error: 'Patient ID required for ABAC' });

  // Check assignment
  if (!req.user.assignedPatients || !req.user.assignedPatients.includes(patientId)) {
    return res.status(403).json({ error: 'ABAC Violation: Doctor is not assigned to this patient' });
  }
  next();
};

module.exports = { authorizeDoctorForPatient };
