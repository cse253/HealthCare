const express = require('express');
const { getMyRecords, getPatientRecords, createRecord } = require('../controllers/recordController');
const { protect, authorizeRoles } = require('../middleware/auth');
const { authorizeDoctorForPatient } = require('../middleware/abac');
const { logAction } = require('../middleware/auditMiddleware');

const router = express.Router();

router.use(protect); // All routes below are JWT protected

// Patient only
router.get('/my-records', authorizeRoles('Patient'), logAction('VIEW_OWN_RECORDS', 'PatientRecord'), getMyRecords);

// Doctor & Admin (with ABAC for Doctor)
router.get('/patient/:patientId', 
  authorizeRoles('Doctor', 'Admin', 'Super Admin'), 
  authorizeDoctorForPatient, 
  logAction('VIEW_PATIENT_RECORDS', 'PatientRecord'), 
  getPatientRecords
);

router.post('/patient', 
  authorizeRoles('Doctor'), 
  authorizeDoctorForPatient, 
  logAction('CREATE_PATIENT_RECORD', 'PatientRecord'), 
  createRecord
);

module.exports = router;
