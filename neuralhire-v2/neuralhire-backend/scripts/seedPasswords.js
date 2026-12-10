
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const db = require('../config/db');

async function seedPasswords() {

  const accounts = [

    {
      table: 'FREELANCER',
      email: 'kamal@example.com'
    },

    {
      table: 'CLIENT',
      email: 'client2@example.com'
    },

    {
      table: 'ADMIN',
      email: 'admin1@example.com'
    }

  ];

  try {

    for (const account of accounts) {

      const password = crypto
        .randomBytes(12)
        .toString('hex');

      const hashedPassword = await bcrypt.hash(
        password,
        12
      );

      const [result] = await db.execute(
        `UPDATE ${account.table}
         SET Password = ?
         WHERE Email = ?
         AND Password = 'DEMO_ONLY'`,

        [hashedPassword, account.email]
      );

      if (result.affectedRows === 1) {

        console.log('-------------------------');
        console.log('Role:', account.table);
        console.log('Email:', account.email);
        console.log('Test password:', password);

      } else {

        console.log(
          account.email,
          'Already updated or not found'
        );

      }

    }

  } catch (error) {

    console.error(error.message);

  } finally {

    await db.end();

  }

}

seedPasswords();
