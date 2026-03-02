const mongoose = require('mongoose');
const { encryptData, decryptData } = require('../utils/encryption');

const recordSchema = new mongoose.Schema({
  patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  diagnosis: { type: String, required: true },
  prescriptions: { type: String },
  vitals: { type: String }
}, { timestamps: true });

recordSchema.pre('save', function(next) {
  if (this.isModified('diagnosis')) this.diagnosis = encryptData(this.diagnosis);
  if (this.isModified('prescriptions')) this.prescriptions = encryptData(this.prescriptions);
  if (this.isModified('vitals')) this.vitals = encryptData(this.vitals);
  next();
});

// Helper instance method to get decrypted data safely
recordSchema.methods.getDecrypted = function() {
  return {
    _id: this._id,
    patientId: this.patientId,
    doctorId: this.doctorId,
    diagnosis: decryptData(this.diagnosis),
    prescriptions: this.prescriptions ? decryptData(this.prescriptions) : null,
    vitals: this.vitals ? decryptData(this.vitals) : null,
    createdAt: this.createdAt,
    updatedAt: this.updatedAt
  };
};

module.exports = mongoose.model('PatientRecord', recordSchema);
