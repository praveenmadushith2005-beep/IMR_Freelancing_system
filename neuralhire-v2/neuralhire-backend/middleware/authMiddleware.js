
const jwt = require('jsonwebtoken');
const db = require('../config/db');

async function requireAuth(req, res, next) {

  const header = req.headers.authorization;

  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({
      message: 'Authentication required'
    });
  }

  const token = header.slice(7);

  let decoded;

  try {

    decoded = jwt.verify(
      token,
      process.env.JWT_SECRET,
      { algorithms: ['HS256'] }
    );

  } catch (error) {

    return res.status(401).json({
      message: 'Invalid or expired token'
    });

  }

  try {

    const queries = {

      freelancer: `
        SELECT Freelancer_ID AS id,
               Full_Name AS name,
               Email AS email,
               Profile_Status
        FROM FREELANCER
        WHERE Freelancer_ID = ?
      `,

      client: `
        SELECT Client_ID AS id,
               Full_Name AS name,
               Email AS email
        FROM CLIENT
        WHERE Client_ID = ?
      `,

      admin: `
        SELECT Admin_ID AS id,
               Name AS name,
               Email AS email
        FROM ADMIN
        WHERE Admin_ID = ?
      `

    };

    if (
      !Object.hasOwn(queries, decoded.role) ||
      !Number.isInteger(decoded.id)
    ) {
      return res.status(401).json({
        message: 'Invalid account'
      });
    }

    const [rows] = await db.execute(
      queries[decoded.role],
      [decoded.id]
    );

    const user = rows[0];

    if (!user) {
      return res.status(401).json({
        message: 'Account not found'
      });
    }

    if (
      decoded.role === 'freelancer' &&
      user.Profile_Status !== 'Approved'
    ) {
      return res.status(403).json({
        message: 'Account is not approved'
      });
    }

    req.user = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: decoded.role
    };

    next();

  } catch (error) {

    console.error(error.message);

    res.status(500).json({
      message: 'Authentication failed'
    });

  }

}

function requireRole(...roles) {

  return (req, res, next) => {

    if (!req.user) {
      return res.status(401).json({
        message: 'Authentication required'
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        message: 'Access denied'
      });
    }

    next();

  };

}

module.exports = {
  requireAuth,
  requireRole
};
