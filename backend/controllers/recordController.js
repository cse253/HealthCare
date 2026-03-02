const PatientRecord = require('../models/PatientRecord');

exports.getMyRecords = async (req, res) => {
  try {
    if (req.user.role !== 'Patient') return res.status(403).json({ error: 'Only patients can access their records here' });
    const records = await PatientRecord.find({ patientId: req.user._id }).populate('doctorId', 'name');
    const decrypted = records.map(r => r.getDecrypted());
    res.json(decrypted);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch personal records' });
  }
};

exports.getPatientRecords = async (req, res) => {
  try {
    const { patientId } = req.params;
    const records = await PatientRecord.find({ patientId }).populate('doctorId', 'name');
    const decrypted = records.map(r => r.getDecrypted());
    res.json(decrypted);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch patient records' });
  }
};

exports.createRecord = async (req, res) => {
  try {
    const { patientId, diagnosis, prescriptions, vitals } = req.body;
    await PatientRecord.create({
      patientId,
      doctorId: req.user._id,
      diagnosis,
      prescriptions,
      vitals
    });
    res.status(201).json({ message: 'Patient record securely encrypted and saved' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create record' });
  }
};
