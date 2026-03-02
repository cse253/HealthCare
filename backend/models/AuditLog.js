const mongoose = require('mongoose');
const crypto = require('crypto');

const auditLogSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  action: { type: String, required: true }, // e.g. "VIEW_RECORD", "LOGIN_FAILED", "EMERGENCY_ACCESS"
  resource: { type: String, required: true }, // e.g. "PatientRecord", "Auth"
  targetId: { type: mongoose.Schema.Types.ObjectId }, // the ID of the resource accessed
  ipAddress: { type: String },
  userAgent: { type: String },
  reason: { type: String }, // Used for break-glass emergency access
  previousHash: { type: String, required: true },
  currentHash: { type: String, required: true }
}, { timestamps: true });

// Pre-save hook to generate blockchain-style hash chain
auditLogSchema.pre('save', async function(next) {
  if (this.isNew) {
    try {
      const lastLog = await this.constructor.findOne().sort({ createdAt: -1 });
      this.previousHash = lastLog ? lastLog.currentHash : '0'.repeat(64); // genesis hash
      
      const dataToHash = \\\\\\\\;
      this.currentHash = crypto.createHash('sha256').update(dataToHash).digest('hex');
      next();
    } catch(err) {
      next(err);
    }
  } else {
    next();
  }
});

module.exports = mongoose.model('AuditLog', auditLogSchema);
