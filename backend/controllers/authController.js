const User = require('../models/User');
const speakeasy = require('speakeasy');
const qrcode = require('qrcode');
const jwt = require('jsonwebtoken');

const LOCK_TIME = 15 * 60 * 1000; // 15 minutes
const MAX_FAILS = 5;

const generateTokens = (id) => {
  const token = jwt.decode(id) ? null : jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '15m' });
  const refreshToken = jwt.sign({ id }, process.env.JWT_REFRESH_SECRET, { expiresIn: '7d' });
  return { token, refreshToken };
};

exports.register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    let user = await User.findOne({ email });
    if (user) return res.status(400).json({ error: 'User already exists' });

    user = await User.create({ name, email, password, role });
    res.status(201).json({ message: 'User registered, please login to setup MFA' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });
    
    // Check account lockout
    if (user.isLocked && user.lockUntil > Date.now()) {
      return res.status(403).json({ error: 'Account is temporarily locked due to many failed login attempts.' });
    }

    const isMatch = await user.comparePassword(password);
    
    if (!isMatch) {
      user.failedLoginAttempts += 1;
      if (user.failedLoginAttempts >= MAX_FAILS) {
        user.isLocked = true;
        user.lockUntil = Date.now() + LOCK_TIME;
      }
      await user.save();
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Success reset fails
    user.failedLoginAttempts = 0;
    user.isLocked = false;
    user.lockUntil = null;
    await user.save();

    // If MFA not enabled, we tell frontend to navigate to MFA setup
    if (!user.isMfaEnabled) {
      // Issue temporary setup token
      const tempToken = jwt.sign({ id: user._id, setupMFA: true }, process.env.JWT_SECRET, { expiresIn: '10m' });
      return res.json({ mfaRequired: true, tempToken, isMfaEnabled: false });
    }

    // MFA is enabled, require MFA code in next step
    const mfaTempToken = jwt.sign({ id: user._id, pendingMFA: true }, process.env.JWT_SECRET, { expiresIn: '5m' });
    res.json({ mfaRequired: true, tempToken: mfaTempToken, isMfaEnabled: true });

  } catch (err) {
    res.status(500).json({ error: 'Server error during login' });
  }
};

exports.setupMFA = async (req, res) => {
  try {
    const decoded = jwt.verify(req.body.tempToken, process.env.JWT_SECRET);
    if (!decoded.setupMFA) return res.status(401).json({ error: 'Invalid token for MFA setup' });

    const user = await User.findById(decoded.id);
    const secret = speakeasy.generateSecret({ name: \MediShield (\)\});
    user.mfaSecret = secret.base32;
    await user.save();

    qrcode.toDataURL(secret.otpauth_url, (err, data_url) => {
      res.json({ secret: secret.base32, qrCode: data_url });
    });
  } catch(err) {
    res.status(500).json({ error: 'MFA Setup error' });
  }
};

exports.verifyMFA = async (req, res) => {
  try {
    const { tempToken, token } = req.body; // Speakeasy token
    const decoded = jwt.verify(tempToken, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);

    const verified = speakeasy.totp.verify({
      secret: user.mfaSecret,
      encoding: 'base32',
      token
    });

    if (!verified) return res.status(400).json({ error: 'Invalid MFA Token' });

    if (!user.isMfaEnabled) {
      user.isMfaEnabled = true;
      await user.save();
    }

    const tokens = generateTokens(user._id);

    res.cookie('jwt', tokens.token, { httpOnly: true, secure: true, sameSite: 'Strict', maxAge: 15*60*1000 });
    res.cookie('refreshJwt', tokens.refreshToken, { httpOnly: true, secure: true, sameSite: 'Strict', maxAge: 7*24*60*60*1000 });

    res.json({ message: 'Login successful', role: user.role, name: user.name });

  } catch (err) {
    res.status(500).json({ error: 'MFA Verification failed' });
  }
};

exports.logout = (req, res) => {
  res.clearCookie('jwt');
  res.clearCookie('refreshJwt');
  res.json({ message: 'Logged out' });
};
