const CryptoJS = require('crypto-js');

const SECRET_KEY = process.env.AES_ENCRYPTION_KEY || 'default_fallback_secret_key_32bytes';

const encryptData = (data) => {
  if (!data) return null;
  const stringData = typeof data === 'object' ? JSON.stringify(data) : String(data);
  return CryptoJS.AES.encrypt(stringData, SECRET_KEY).toString();
};

const decryptData = (cipherText) => {
  if (!cipherText) return null;
  try {
    const bytes = CryptoJS.AES.decrypt(cipherText, SECRET_KEY);
    return bytes.toString(CryptoJS.enc.Utf8);
  } catch (error) {
    console.error('Decryption failed', error);
    return null;
  }
};

module.exports = { encryptData, decryptData };
