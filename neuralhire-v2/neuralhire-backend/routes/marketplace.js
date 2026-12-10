
const express = require('express');
const db = require('../config/db');

const router = express.Router();

router.get('/', async (req, res) => {

  try {

    const [rows] = await db.query(`
      SELECT
        s.Service_ID,
        s.Freelancer_ID,
        s.Skill_ID,
        s.Service_Title,
        s.Description,
        s.Base_Price,
        s.Delivery_Days,
        f.Full_Name,
        f.Bio,
        f.Profile_Status,
        k.Skill_Name
      FROM AI_SERVICE s

      INNER JOIN FREELANCER f
        ON s.Freelancer_ID = f.Freelancer_ID

      INNER JOIN AI_SKILL k
        ON s.Skill_ID = k.Skill_ID

      WHERE f.Profile_Status = 'Approved'

      ORDER BY s.Service_ID
    `);

    const [skills] = await db.query(`
      SELECT
        Skill_ID,
        Skill_Name,
        Category
      FROM AI_SKILL
      ORDER BY Skill_Name
    `);

    const services = rows.map(row => ({

      Service_ID: row.Service_ID,
      Freelancer_ID: row.Freelancer_ID,
      Skill_ID: row.Skill_ID,
      Service_Title: row.Service_Title,
      Description: row.Description,
      Base_Price: Number(row.Base_Price),
      Delivery_Days: row.Delivery_Days,

      freelancer: {
        Freelancer_ID: row.Freelancer_ID,
        Full_Name: row.Full_Name,
        Bio: row.Bio,
        Profile_Status: row.Profile_Status
      },

      skill: {
        Skill_ID: row.Skill_ID,
        Skill_Name: row.Skill_Name
      }

    }));

    res.json({
      services,
      skills
    });

  } catch (error) {

    console.error(error.message);

    res.status(500).json({
      message: 'Unable to load marketplace'
    });

  }

});

module.exports = router;
