const express = require('express');
const db = require('../config/db');

const {
  requireAuth,
  requireRole
} = require('../middleware/authMiddleware');

const router = express.Router();

// ==========================================
// ADMIN AUTHORIZATION
// ==========================================

router.use(
  requireAuth,
  requireRole('admin')
);

router.use(async (req, res, next) => {

  try {

    const [rows] = await db.execute(`
      SELECT Role
      FROM ADMIN
      WHERE Admin_ID = ?
    `, [req.user.id]);

    if (
      !rows.length ||
      !['Super Admin', 'Admin'].includes(rows[0].Role)
    ) {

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

});

// ==========================================
// HELPERS
// ==========================================

function validId(id) {

  return Number.isSafeInteger(id) &&
    id > 0 &&
    id <= 2147483647;

}

function fail(status, message) {

  const error = new Error(message);

  error.status = status;

  throw error;

}

function handle(callback) {

  return async (req, res) => {

    try {

      await callback(req, res);

    } catch (error) {

      if (error.status) {

        return res.status(error.status).json({
          message: error.message
        });

      }

      if (error.code === 'ER_DUP_ENTRY') {

        return res.status(409).json({
          message: 'A record with these details already exists'
        });

      }

      if (
        error.code === 'ER_ROW_IS_REFERENCED_2' ||
        error.code === 'ER_ROW_IS_REFERENCED'
      ) {

        return res.status(409).json({
          message: 'Cannot delete a record linked to existing data'
        });

      }

      console.error(error.message);

      res.status(500).json({
        message: 'Unable to process admin request'
      });

    }

  };

}

// ==========================================
// GET ACTUAL ADMIN WORKSPACE DATA
// ==========================================

router.get('/workspace', handle(async (req, res) => {

  const queries = {

    allFreelancers: `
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
      ORDER BY Freelancer_ID DESC
    `,

    clients: `
      SELECT
        Client_ID,
        Full_Name,
        Organization_Name,
        Email,
        Contact_Number,
        Country,
        Created_At
      FROM CLIENT
      ORDER BY Client_ID DESC
    `,

    skillCatalog: `
      SELECT
        Skill_ID,
        Created_By_Admin_ID,
        Skill_Name,
        Category,
        Description
      FROM AI_SKILL
      ORDER BY Skill_Name
    `,

    myServices: `
      SELECT
        Service_ID,
        Freelancer_ID,
        Skill_ID,
        Service_Title,
        Description,
        Base_Price,
        Delivery_Days
      FROM AI_SERVICE
      ORDER BY Service_ID DESC
    `,

    projects: `
      SELECT
        Project_ID,
        Client_ID,
        Title,
        Description,
        Budget,
        Deadline,
        Status,
        Posted_Date
      FROM PROJECT
      ORDER BY Posted_Date ASC, Project_ID ASC
    `,

    myProposals: `
      SELECT
        Proposal_ID,
        Project_ID,
        Freelancer_ID,
        Cover_Letter,
        Bid_Amount,
        Estimated_Days,
        Proposal_Status,
        Submitted_Date
      FROM PROPOSAL
      ORDER BY Proposal_ID DESC
    `,

    myAssignments: `
      SELECT
        Assignment_ID,
        Project_ID,
        Freelancer_ID,
        Proposal_ID,
        Start_Date,
        End_Date,
        Assignment_Status
      FROM PROJECT_ASSIGNMENT
      ORDER BY Assignment_ID DESC
    `,

    myPayments: `
      SELECT
        Payment_ID,
        Assignment_ID,
        Amount,
        Payment_Method,
        Payment_Status,
        Payment_Date
      FROM PAYMENT
      ORDER BY Payment_ID DESC
    `,

    myReviews: `
      SELECT
        Review_ID,
        Assignment_ID,
        Reviewer_Type,
        Rating,
        Comment,
        Review_Date
      FROM REVIEW
      ORDER BY Review_ID DESC
    `

  };

  const results = await Promise.all(

    Object.entries(queries).map(
      async ([key, sql]) => {

        const [rows] = await db.query(sql);

        return [key, rows];

      }
    )

  );

  const workspace = Object.fromEntries(results);

  // NORMALIZE DECIMAL VALUES

  workspace.allFreelancers =
    workspace.allFreelancers.map(item => ({
      ...item,
      Hourly_Rate: item.Hourly_Rate === null
        ? null
        : Number(item.Hourly_Rate)
    }));

  workspace.myServices =
    workspace.myServices.map(item => ({
      ...item,
      Base_Price: Number(item.Base_Price)
    }));

  workspace.projects =
    workspace.projects.map(item => ({
      ...item,
      Budget: Number(item.Budget)
    }));

  workspace.myProposals =
    workspace.myProposals.map(item => ({
      ...item,
      Bid_Amount: Number(item.Bid_Amount)
    }));

  workspace.myPayments =
    workspace.myPayments.map(item => ({
      ...item,
      Amount: Number(item.Amount)
    }));

  res.json(workspace);

}));

// ==========================================
// UPDATE CLIENT DETAILS
// ==========================================

router.put('/clients/:id', handle(async (req, res) => {

  const clientId = Number(req.params.id);

  if (!validId(clientId)) {

    fail(400, 'Invalid client ID');

  }

  const {
    Full_Name,
    Organization_Name = '',
    Contact_Number,
    Country
  } = req.body || {};

  if (

    typeof Full_Name !== 'string' ||
    !Full_Name.trim() ||
    Full_Name.trim().length > 100 ||

    typeof Organization_Name !== 'string' ||
    Organization_Name.trim().length > 150 ||

    typeof Contact_Number !== 'string' ||
    !Contact_Number.trim() ||
    Contact_Number.trim().length > 20 ||

    typeof Country !== 'string' ||
    !Country.trim() ||
    Country.trim().length > 100

  ) {

    fail(400, 'Invalid client details');

  }

  const [result] = await db.execute(`
    UPDATE CLIENT
    SET
      Full_Name = ?,
      Organization_Name = ?,
      Contact_Number = ?,
      Country = ?
    WHERE Client_ID = ?
  `, [

    Full_Name.trim(),
    Organization_Name.trim(),
    Contact_Number.trim(),
    Country.trim(),
    clientId

  ]);

  if (!result.affectedRows) {

    const [rows] = await db.execute(`
      SELECT Client_ID
      FROM CLIENT
      WHERE Client_ID = ?
    `, [clientId]);

    if (!rows.length) {

      fail(404, 'Client not found');

    }

  }

  res.json({
    message: 'Client updated successfully'
  });

}));

// ==========================================
// AI SKILL VALIDATION
// ==========================================

function validateSkill(body) {

  const {
    Skill_Name,
    Category,
    Description = ''
  } = body || {};

  if (

    typeof Skill_Name !== 'string' ||
    !Skill_Name.trim() ||
    Skill_Name.trim().length > 100 ||

    typeof Category !== 'string' ||
    !Category.trim() ||
    Category.trim().length > 100 ||

    typeof Description !== 'string' ||
    Description.trim().length > 2000

  ) {

    fail(400, 'Invalid AI skill details');

  }

  return {

    Skill_Name: Skill_Name.trim(),

    Category: Category.trim(),

    Description: Description.trim()

  };

}

// ==========================================
// CREATE AI SKILL
// ==========================================

router.post('/skills', handle(async (req, res) => {

  const data = validateSkill(req.body);

  const [result] = await db.execute(`
    INSERT INTO AI_SKILL (
      Created_By_Admin_ID,
      Skill_Name,
      Category,
      Description
    )
    VALUES (?, ?, ?, ?)
  `, [

    req.user.id,

    data.Skill_Name,

    data.Category,

    data.Description

  ]);

  res.status(201).json({

    message: 'AI skill created successfully',

    skillId: result.insertId

  });

}));

// ==========================================
// UPDATE AI SKILL
// ==========================================

router.put('/skills/:id', handle(async (req, res) => {

  const skillId = Number(req.params.id);

  if (!validId(skillId)) {

    fail(400, 'Invalid skill ID');

  }

  const data = validateSkill(req.body);

  const [result] = await db.execute(`
    UPDATE AI_SKILL
    SET
      Skill_Name = ?,
      Category = ?,
      Description = ?
    WHERE Skill_ID = ?
  `, [

    data.Skill_Name,

    data.Category,

    data.Description,

    skillId

  ]);

  if (!result.affectedRows) {

    const [rows] = await db.execute(`
      SELECT Skill_ID
      FROM AI_SKILL
      WHERE Skill_ID = ?
    `, [skillId]);

    if (!rows.length) {

      fail(404, 'Skill not found');

    }

  }

  res.json({
    message: 'AI skill updated successfully'
  });

}));

// ==========================================
// DELETE UNUSED AI SKILL
// ==========================================

router.delete('/skills/:id', handle(async (req, res) => {

  const skillId = Number(req.params.id);

  if (!validId(skillId)) {

    fail(400, 'Invalid skill ID');

  }

  const [result] = await db.execute(`
    DELETE FROM AI_SKILL
    WHERE Skill_ID = ?
  `, [skillId]);

  if (!result.affectedRows) {

    fail(404, 'Skill not found');

  }

  res.json({
    message: 'AI skill deleted successfully'
  });

}));

module.exports = router;