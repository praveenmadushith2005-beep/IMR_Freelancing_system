const {
  requireAuth,
  requireRole
} = require('../middleware/authMiddleware');
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');

const router = express.Router();

router.post('/login', async (req, res) => {

  try {

    const { email, password, role } = req.body;

    if (
      typeof email !== 'string' ||
      typeof password !== 'string' ||
      !email.trim() ||
      !password ||
      password.length > 72
    ) {
      return res.status(400).json({
        message: 'Email and password are required'
      });
    }

    let query;

    switch (role) {

      case 'freelancer':

        query = `
          SELECT
            Freelancer_ID AS User_ID,
            Full_Name AS Name,
            Email,
            Password,
            Profile_Status
          FROM FREELANCER
          WHERE Email = ?
        `;

        break;

      case 'client':

        query = `
          SELECT
            Client_ID AS User_ID,
            Full_Name AS Name,
            Email,
            Password
          FROM CLIENT
          WHERE Email = ?
        `;

        break;

      case 'admin':

        query = `
          SELECT
            Admin_ID AS User_ID,
            Name,
            Email,
            Password
          FROM ADMIN
          WHERE Email = ?
        `;

        break;

      default:

        return res.status(400).json({
          message: 'Invalid user role'
        });

    }

    const [rows] = await db.execute(
      query,
      [email.trim()]
    );

    const user = rows[0];

    if (
      !user ||
      !await bcrypt.compare(
        password,
        user.Password
      )
    ) {

      return res.status(401).json({
        message: 'Invalid email or password'
      });

    }

    if (
      role === 'freelancer' &&
      user.Profile_Status !== 'Approved'
    ) {

      return res.status(403).json({
        message: 'Your account is not approved'
      });

    }

    const token = jwt.sign(

      {
        id: user.User_ID,
        role: role
      },

      process.env.JWT_SECRET,

      {
        expiresIn: '1h'
      }

    );

    res.json({

      message: 'Login successful',

      token,

      user: {
        id: user.User_ID,
        name: user.Name,
        email: user.Email,
        role: role
      }

    });

  } catch (error) {

    console.error(error.message);

    res.status(500).json({
      message: 'Login failed'
    });

  }

});


router.post('/register', async (req, res) => {

  try {

    const {
      name,
      email,
      password,
      role
    } = req.body;

    // VALIDATE INPUTS

    if (
      typeof name !== 'string' ||
      typeof email !== 'string' ||
      typeof password !== 'string' ||
      !name.trim() ||
      !email.trim()
    ) {
      return res.status(400).json({
        message: 'Please complete all required fields'
      });
    }

    if (
      name.trim().length > 100 ||
      email.trim().length > 150 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
    ) {
      return res.status(400).json({
        message: 'Invalid name or email'
      });
    }

    if (
      password.length < 12 ||
      Buffer.byteLength(password, 'utf8') > 72
    ) {
      return res.status(400).json({
        message: 'Password must have at least 12 characters and at most 72 bytes'
      });
    }

    // VALIDATE ROLE

    if (
      role !== 'freelancer' &&
      role !== 'client'
    ) {
      return res.status(400).json({
        message: 'Invalid registration role'
      });
    }

    const table = role === 'freelancer'
      ? 'FREELANCER'
      : 'CLIENT';

    const cleanEmail = email
      .trim()
      .toLowerCase();


    const {
  bio = '',
  hourlyRate,
  experienceYears,
  organizationName = '',
  contactNumber,
  country
} = req.body;

if (role === 'freelancer') {

  if (
    typeof bio !== 'string' ||
    bio.length > 2000 ||
    typeof hourlyRate !== 'number' ||
    !Number.isFinite(hourlyRate) ||
    hourlyRate < 0 ||
    hourlyRate > 99999999.99 ||
    !Number.isInteger(experienceYears) ||
    experienceYears < 0 ||
    experienceYears > 2147483647
  ) {
    return res.status(400).json({
      message: 'Invalid freelancer profile details'
    });
  }

} else {

  if (
    typeof organizationName !== 'string' ||
    organizationName.length > 150 ||
    typeof contactNumber !== 'string' ||
    !contactNumber.trim() ||
    contactNumber.length > 20 ||
    typeof country !== 'string' ||
    !country.trim() ||
    country.length > 100
  ) {
    return res.status(400).json({
      message: 'Invalid client profile details'
    });
  }

}


    // CHECK EXISTING ACCOUNT

    const [existing] = await db.execute(
      `SELECT Email FROM ${table}
       WHERE Email = ?`,
      [cleanEmail]
    );

    if (existing.length > 0) {

      return res.status(409).json({
        message: 'Email already registered'
      });

    }

    // FIND MANAGING ADMIN

    const [admins] = await db.query(`
      SELECT Admin_ID
      FROM ADMIN
      ORDER BY Admin_ID
      LIMIT 1
    `);

    if (!admins.length) {

      return res.status(503).json({
        message: 'Registration is unavailable'
      });

    }

    const adminId = admins[0].Admin_ID;

    // HASH PASSWORD

    const hashedPassword = await bcrypt.hash(
      password,
      12
    );

    // CREATE ACCOUNT

    

    
let result;

if (role === 'freelancer') {

  [result] = await db.execute(`
    INSERT INTO FREELANCER (
      Managed_By_Admin_ID,
      Full_Name,
      Email,
      Password,
      Bio,
      Hourly_Rate,
      Experience_Years,
      Profile_Status
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, 'Pending')
  `, [
    adminId,
    name.trim(),
    cleanEmail,
    hashedPassword,
    bio.trim(),
    hourlyRate,
    experienceYears
  ]);

} else {

  [result] = await db.execute(`
    INSERT INTO CLIENT (
      Managed_By_Admin_ID,
      Full_Name,
      Email,
      Password,
      Organization_Name,
      Contact_Number,
      Country
    )
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `, [
    adminId,
    name.trim(),
    cleanEmail,
    hashedPassword,
    organizationName.trim(),
    contactNumber.trim(),
    country.trim()
  ]);

}


    // SUCCESS RESPONSE

    res.status(201).json({

      message: role === 'freelancer'
        ? 'Registration successful. Awaiting admin approval.'
        : 'Registration successful',

      user: {
        id: result.insertId,
        name: name.trim(),
        email: cleanEmail,
        role
      }

    });

  } catch (error) {

    if (error.code === 'ER_DUP_ENTRY') {

      return res.status(409).json({
        message: 'Email already registered'
      });

    }

    console.error(error.message);

    res.status(500).json({
      message: 'Registration failed'
    });

  }

});


router.get('/me', requireAuth, (req, res) => {

  res.json({
    user: req.user
  });

});

router.get(
  '/admin-check',
  requireAuth,
  requireRole('admin'),
  (req, res) => {
    res.json({
      message: 'Admin access granted'
    });
  }
);


module.exports = router;
