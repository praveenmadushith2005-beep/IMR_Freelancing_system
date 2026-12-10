
const express = require('express');
const db = require('../config/db');

const {
  requireAuth,
  requireRole
} = require('../middleware/authMiddleware');

const router = express.Router();

// VERIFY ADMIN PERMISSIONS

async function requireManagingAdmin(req, res, next) {
  try {
    const [rows] = await db.execute(
      'SELECT Role FROM ADMIN WHERE Admin_ID = ?',
      [req.user.id]
    );

    const role = rows[0]?.Role;

    if (!['Super Admin', 'Admin'].includes(role)) {
      return res.status(403).json({
        message: 'Admin permission required'
      });
    }

    next();

  } catch (error) {
    console.error(error.message);

    res.status(500).json({
      message: 'Permission verification failed'
    });
  }
}

router.use(
  requireAuth,
  requireRole('admin'),
  requireManagingAdmin
);

// GET ALL FREELANCERS

router.get('/', async (req, res) => {

  try {

    const [rows] = await db.query(`
      SELECT
        Freelancer_ID,
        Full_Name,
        Email,
        Bio,
        Hourly_Rate,
        Experience_Years,
        Profile_Status,
        Created_At
      FROM FREELANCER
      ORDER BY
        CASE
          WHEN Profile_Status = 'Pending' THEN 0
          ELSE 1
        END,
        Freelancer_ID DESC
    `);

    res.json({
      freelancers: rows
    });

  } catch (error) {

    console.error(error.message);

    res.status(500).json({
      message: 'Unable to load freelancers'
    });

  }

});

// APPROVE FREELANCER

router.patch('/:id/approve', async (req, res) => {

  try {

    const freelancerId = Number(req.params.id);

    if (
      !Number.isSafeInteger(freelancerId) ||
      freelancerId <= 0
    ) {
      return res.status(400).json({
        message: 'Invalid freelancer ID'
      });
    }

    const [result] = await db.execute(`
      UPDATE FREELANCER
      SET Profile_Status = 'Approved'
      WHERE Freelancer_ID = ?
      AND Profile_Status = 'Pending'
    `, [freelancerId]);

    if (result.affectedRows === 0) {

      return res.status(409).json({
        message: 'Account not found or not pending'
      });

    }

    res.json({
      message: 'Freelancer approved successfully',
      freelancerId,
      status: 'Approved'
    });

  } catch (error) {

    console.error(error.message);

    res.status(500).json({
      message: 'Unable to approve freelancer'
    });

  }

});

module.exports = router;
