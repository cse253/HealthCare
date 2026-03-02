const maskAadhaar = (aadhaarStr) => {
  if (!aadhaarStr || aadhaarStr.length < 4) return aadhaarStr;
  return 'XXXX-XXXX-' + aadhaarStr.slice(-4);
};

const maskPhone = (phoneStr) => {
  if (!phoneStr || phoneStr.length < 4) return phoneStr;
  return 'XXXXXX' + phoneStr.slice(-4);
};

module.exports = { maskAadhaar, maskPhone };
