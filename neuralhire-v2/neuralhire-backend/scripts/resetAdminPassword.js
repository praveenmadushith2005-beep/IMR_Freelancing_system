
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const db = require('../config/db');

async function resetAdminPassword() {

  try {

    const password = crypto
      .randomBytes(12)
      .toString('hex');

    const hashedPassword = await bcrypt.hash(
      password,
      12
    );

    const [result] = await db.execute(
      `UPDATE ADMIN
       SET Password = ?
       WHERE Admin_ID = 1
       AND Email = ?`,
      [hashedPassword, 'admin1@example.com']
    );

    if (result.affectedRows !== 1) {
      throw new Error('Admin account not found');
    }

    console.log('Admin password reset successful');
    console.log('Email: admin1@example.com');
    console.log('New Password:', password);

  } catch (error) {

    console.error(error.message);

  } finally {

    await db.end();

  }

}

resetAdminPassword();
