# MediShield - Secure Healthcare Access Control System

## Architecture Overview
MediShield is a highly secure, compliance-focused web application designed for hospitals to manage sensitive patient records. Built on Zero Trust Architecture principles, it ensures strict access control, comprehensive logging, and robust cryptography.

### Tech Stack
- **Frontend**: React (Vite) + Tailwind CSS
- **Backend**: Node.js + Express
- **Database**: MongoDB (Mongoose)
- **Security**: AES-256 (CryptoJS), JWT, Speakeasy (MFA), bcryptjs, Helmet

## Security Features Deep Dive

1. **End-to-End Database Encryption (AES-256)**:
   - All medical data (Diagnosis, Prescriptions, Vitals) is symmetrically encrypted before touching the database. Decryption only occurs in memory on the backend when explicitly requested by an authorized role.

2. **Attribute-Based Access Control (ABAC)**:
   - Doctors cannot access just any patient's records. The ABAC middleware strictly verifies if the target Patient ID is present in the Doctor's \ssignedPatients\ array.

3. **Multi-Factor Authentication (MFA)**:
   - Users must use a TOTP application (like Google Authenticator) for their second factor.
   - Initial login issues a temporary 5-min JWT, which is consumed upon successful 6-digit TOTP validation to issue the real HttpOnly cookies.

4. **Immutable Audit Trail (Blockchain concept)**:
   - Every read and write to PatientRecords or Authentication state triggers the \uditMiddleware\.
   - Each Audit Log entry contains a computationally expensive SHA-256 hash containing its own data PLUS the previous entry's hash (\previousHash\), meaning logs cannot be maliciously altered without invalidating the entire chain.

5. **Threat Detection & Rate Limiting**:
   - Accounts auto-lock after 5 failed login attempts for 15 minutes.
   - The Super Admin 'Sec-Ops Dashboard' aggregates logs in real-time, detecting high-velocity anomalies (e.g. 1 user querying >5 distinct patients in under 1 hour).

6. **Break-Glass Emergency Access**:
   - Super Admins can override ABAC to access critical records in emergencies, but they must provide a mandatory 'Emergency Reason' which is heavily audited in the security logs.
