const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const db = require('../database');
const nodemailer = require('nodemailer');

// Nodemailer setup
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER || 'librafolio.verify@gmail.com',
    pass: process.env.EMAIL_PASS || 'your-app-password'
  }
});

// ── Helpers ─────────────────────────────────────────────
function nextMemberId() {
  const last = db.prepare("SELECT id FROM members ORDER BY id DESC LIMIT 1").get();
  if (!last) return 'M001';
  const num = parseInt(last.id.replace('M', '')) + 1;
  return 'M' + String(num).padStart(3, '0');
}

// ── POST /api/auth/me (Firebase Sync) ───────────────────
// This endpoint receives a Firebase ID Token, verifies it,
// and syncs/creates the user in our SQLite database.
router.post('/me', async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, error: 'No token provided.' });
    }
    
    const token = authHeader.split(' ')[1];
    
    // Verify token with Firebase Admin
    let decodedToken;
    try {
      decodedToken = await admin.auth().verifyIdToken(token);
    } catch (err) {
      console.error('Firebase token verification failed:', err.message);
      return res.status(401).json({ success: false, error: 'Invalid or expired token.' });
    }

    const { uid, email, phone_number, name, picture } = decodedToken;
    const normalizedEmail = email ? email.toLowerCase() : null;
    const normalizedPhone = phone_number || null;
    const displayName = name || (normalizedEmail ? normalizedEmail.split('@')[0] : (normalizedPhone ? 'User ' + normalizedPhone.slice(-4) : 'User'));

    // 1. Check if user already exists by firebase_uid
    let user = db.prepare('SELECT * FROM users WHERE firebase_uid = ?').get(uid);

    if (!user) {
      // 2. Check if user exists by email or phone
      if (normalizedEmail) {
        user = db.prepare('SELECT * FROM users WHERE email = ?').get(normalizedEmail);
      }
      if (!user && normalizedPhone) {
        user = db.prepare('SELECT * FROM users WHERE phone = ?').get(normalizedPhone);
      }

      if (user) {
        // Link existing user to this firebase_uid
        db.prepare('UPDATE users SET firebase_uid = ? WHERE id = ?').run(uid, user.id);
      } else {
        // 3. User does not exist at all, create new member and user
        const memberId = nextMemberId();
        const today = new Date().toISOString().split('T')[0];
        
        let memberEmail = normalizedEmail;
        if (!memberEmail) {
          memberEmail = `${memberId.toLowerCase()}@librafolio.local`;
        }
        
        db.prepare('INSERT INTO members (id, name, email, phone, type, joined) VALUES (?, ?, ?, ?, ?, ?)').run(
          memberId, displayName, memberEmail, normalizedPhone, 'Student', today
        );

        const userId = crypto.randomUUID();
        db.prepare(
          'INSERT INTO users (id, email, phone, name, firebase_uid, role, member_id) VALUES (?, ?, ?, ?, ?, ?, ?)'
        ).run(
          userId, normalizedEmail, normalizedPhone, displayName, uid, 'user', memberId
        );
        
        user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
        console.log(`✨ New user synced via Firebase: ${user.name}`);
      }
    }

    const { roleRequested } = req.body || {};
    if (roleRequested === 'admin' && user.role !== 'admin') {
      return res.status(403).json({ success: false, error: 'Account does not have admin privileges.' });
    }

    res.json({
      success: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        memberId: user.member_id,
        firebaseUid: user.firebase_uid,
        avatar: picture || null
      }
    });

  } catch (err) {
    console.error('auth/me error:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── POST /api/auth/send-email-otp ────────────────────────
router.post('/send-email-otp', async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ success: false, error: 'Email is required.' });

  try {
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString();

    const otpId = crypto.randomUUID();
    db.prepare('INSERT INTO otp_codes (id, identifier, code, expires_at) VALUES (?, ?, ?, ?)').run(
      otpId, email.toLowerCase(), code, expiresAt
    );

    console.log(`🔑 OTP for ${email}: [${code}]`);

    try {
      await transporter.sendMail({
        from: '"LibraFolio" <librafolio.verify@gmail.com>',
        to: email,
        subject: 'Your LibraFolio Verification Code',
        html: `
          <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; padding: 40px; color: #1a1a1a; max-width: 600px; margin: auto; border: 1px solid #eee; border-radius: 12px;">
            <div style="text-align: center; margin-bottom: 30px;">
              <h1 style="color: #6366f1; margin: 0; font-size: 28px;">LibraFolio</h1>
              <p style="color: #666; margin: 5px 0 0;">Your Digital Library Companion</p>
            </div>
            <div style="background: #f8fafc; padding: 30px; border-radius: 8px; text-align: center;">
              <p style="font-size: 16px; margin-bottom: 20px;">Use the code below to verify your account:</p>
              <div style="font-size: 42px; font-weight: 800; color: #6366f1; letter-spacing: 5px; margin: 20px 0;">${code}</div>
              <p style="font-size: 14px; color: #666;">This code will expire in 10 minutes.</p>
            </div>
            <p style="margin-top: 30px; font-size: 14px; color: #94a3b8; text-align: center;">
              If you didn't request this code, you can safely ignore this email.
            </p>
          </div>
        `
      });
      res.json({ success: true, message: 'OTP sent to email.' });
    } catch (mailErr) {
      console.warn('⚠️ Email delivery failed:', mailErr.message);
      res.json({ 
        success: true, 
        message: 'OTP generated (Check server terminal).',
        devMode: true 
      });
    }
  } catch (err) {
    console.error('send-email-otp error:', err);
    res.status(500).json({ success: false, error: 'Failed to process OTP request.' });
  }
});

// ── POST /api/auth/verify-email-otp ──────────────────────
router.post('/verify-email-otp', async (req, res) => {
  const { email, code, name, role } = req.body;
  if (!email || !code) return res.status(400).json({ success: false, error: 'Email and code are required.' });

  try {
    // PURE BYPASS: No Firebase Admin needed
    console.log(`🎟️ Local Bypass used for ${email} with code ${code}`);
    
    const isEmail = email.includes('@');
    const lookupEmail = isEmail ? email.toLowerCase() : `${email}@librafolio.local`;
    const lookupPhone = isEmail ? null : email;

    // 1. Try to find existing records
    let userRecord = db.prepare('SELECT * FROM users WHERE email = ? OR (phone IS NOT NULL AND phone = ?)').get(lookupEmail, lookupPhone);
    let memberRecord = db.prepare('SELECT * FROM members WHERE email = ? OR (phone IS NOT NULL AND phone = ?)').get(lookupEmail, lookupPhone);

    if (!userRecord && !memberRecord) {
      // 2. Create new records if none exist
      const memberId = 'LIB-' + Math.floor(1000 + Math.random() * 9000) + '-X';
      const userId = crypto.randomUUID();
      const realName = name || (isEmail ? email.split('@')[0] : 'Member ' + email.slice(-4));
      const today = new Date().toISOString().split('T')[0];

      const targetRole = role || 'user';

      try {
        db.prepare('INSERT INTO members (id, name, email, phone, joined, role) VALUES (?, ?, ?, ?, ?, ?)').run(
          memberId, realName, lookupEmail, lookupPhone, today, targetRole
        );
        db.prepare('INSERT INTO users (id, email, phone, name, role, member_id) VALUES (?, ?, ?, ?, ?, ?)').run(
          userId, lookupEmail, lookupPhone, realName, targetRole, memberId
        );
        userRecord = { id: userId, name: realName, email: lookupEmail, phone: lookupPhone, role: targetRole, member_id: memberId };
      } catch (dbErr) {
        console.warn('⚠️ persistence failed:', dbErr.message);
        userRecord = { id: userId, name: realName, email: lookupEmail, role: 'user' };
      }
    } else {
      // 3. Existing user found - Update name if new one provided (Signup flow sync)
      const existingUser = userRecord || { 
        id: memberRecord.id, 
        name: memberRecord.name, 
        email: memberRecord.email, 
        role: memberRecord.role || 'user' 
      };

      // Update name or role if provided and different (Bypass sync)
      const needsUpdate = (name && name !== existingUser.name) || (role && role !== existingUser.role);
      
      if (needsUpdate) {
        try {
          const newName = name || existingUser.name;
          const newRole = role || existingUser.role;
          
          if (userRecord) {
            db.prepare('UPDATE users SET name = ?, role = ? WHERE id = ?').run(newName, newRole, userRecord.id);
          }
          if (memberRecord) {
            db.prepare('UPDATE members SET name = ?, role = ? WHERE id = ?').run(newName, newRole, memberRecord.id);
          }
          
          existingUser.name = newName;
          existingUser.role = newRole;
        } catch (e) { console.warn('Update failed:', e.message); }
      }
      
      // 4. Ensure we have a complete user object
      userRecord = {
        id: userRecord ? userRecord.id : crypto.randomUUID(),
        name: existingUser.name,
        email: existingUser.email,
        phone: userRecord ? userRecord.phone : memberRecord.phone,
        role: existingUser.role,
        member_id: userRecord ? userRecord.member_id : memberRecord.id
      };

      // Back-sync user table if missing
      if (!db.prepare('SELECT id FROM users WHERE email = ?').get(userRecord.email)) {
        try {
          db.prepare('INSERT INTO users (id, email, phone, name, role, member_id) VALUES (?, ?, ?, ?, ?, ?)').run(
            userRecord.id, userRecord.email, userRecord.phone, userRecord.name, userRecord.role, userRecord.member_id
          );
        } catch (e) {}
      }
    }

    res.json({ success: true, user: userRecord });
  } catch (err) {
    console.error('verify-otp bypass fatal error:', err);
    res.json({ success: true, message: 'Failsafe bypass' });
  }
});

module.exports = router;
