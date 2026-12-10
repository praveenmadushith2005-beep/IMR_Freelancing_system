
const express = require('express');

const db = require('../config/db');

const {
  requireAuth,
  requireRole
} = require('../middleware/authMiddleware');

const router = express.Router();

router.use(
  requireAuth,
  requireRole('freelancer')
);

// GET FREELANCER DASHBOARD

router.get('/dashboard', async (req, res) => {

  try {

    const freelancerId = req.user.id;

    // FREELANCER PROFILE

    const [profiles] = await db.execute(`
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
      WHERE Freelancer_ID = ?
    `, [freelancerId]);

    if (!profiles.length) {

      return res.status(404).json({
        message: 'Freelancer not found'
      });

    }

    // TOTAL EARNINGS

    const [earnings] = await db.execute(`
      SELECT COALESCE(SUM(p.Amount), 0)
        AS Total_Earnings
      FROM PAYMENT p
      JOIN PROJECT_ASSIGNMENT a
        ON p.Assignment_ID = a.Assignment_ID
      WHERE a.Freelancer_ID = ?
      AND p.Payment_Status = 'Completed'
    `, [freelancerId]);

    // ACTIVE PROJECTS

    const [activeProjects] = await db.execute(`
      SELECT COUNT(*) AS Total
      FROM PROJECT_ASSIGNMENT
      WHERE Freelancer_ID = ?
      AND Assignment_Status IN (
        'Assigned', 'In Progress'
      )
    `, [freelancerId]);

    // TOTAL PROPOSALS

    const [proposals] = await db.execute(`
      SELECT COUNT(*) AS Total
      FROM PROPOSAL
      WHERE Freelancer_ID = ?
    `, [freelancerId]);

    // AVERAGE CLIENT RATING

    const [ratings] = await db.execute(`
      SELECT AVG(r.Rating) AS Average_Rating
      FROM REVIEW r
      JOIN PROJECT_ASSIGNMENT a
        ON r.Assignment_ID = a.Assignment_ID
      WHERE a.Freelancer_ID = ?
      AND r.Reviewer_Type = 'Client'
    `, [freelancerId]);

    // RECENT PROPOSALS

    const [recentProposals] = await db.execute(`
      SELECT
        pr.Proposal_ID,
        pr.Project_ID,
        p.Title AS Project_Title,
        pr.Bid_Amount,
        pr.Estimated_Days,
        pr.Proposal_Status,
        pr.Submitted_Date
      FROM PROPOSAL pr
      JOIN PROJECT p
        ON pr.Project_ID = p.Project_ID
      WHERE pr.Freelancer_ID = ?
      ORDER BY pr.Submitted_Date DESC,
               pr.Proposal_ID DESC
      LIMIT 5
    `, [freelancerId]);

    // API RESPONSE

    res.json({

      profile: profiles[0],

      stats: {

        totalEarnings:
          Number(earnings[0].Total_Earnings),

        activeProjects:
          Number(activeProjects[0].Total),

        proposalsSent:
          Number(proposals[0].Total),

        averageRating:
          ratings[0].Average_Rating === null
            ? null
            : Number(ratings[0].Average_Rating)

      },

      recentProposals

    });

  } catch (error) {

    console.error(error.message);

    res.status(500).json({
      message: 'Unable to load freelancer dashboard'
    });

  }

});



// GET FREELANCER PROFILE

router.get('/profile', async (req, res) => {

  try {

    const [rows] = await db.execute(`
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
      WHERE Freelancer_ID = ?
    `, [req.user.id]);

    if (!rows.length) {
      return res.status(404).json({
        message: 'Profile not found'
      });
    }

    res.json({
      profile: rows[0]
    });

  } catch (error) {

    console.error(error.message);

    res.status(500).json({
      message: 'Unable to load profile'
    });

  }

});


// UPDATE FREELANCER PROFILE

router.put('/profile', async (req, res) => {

  try {

    const {
      Full_Name,
      Bio,
      Hourly_Rate,
      Experience_Years
    } = req.body;

    // VALIDATE PROFILE DETAILS

    if (
      typeof Full_Name !== 'string' ||
      !Full_Name.trim() ||
      Full_Name.trim().length > 100 ||
      typeof Bio !== 'string' ||
      Bio.length > 2000 ||
      typeof Hourly_Rate !== 'number' ||
      !Number.isFinite(Hourly_Rate) ||
      Hourly_Rate < 0 ||
      Hourly_Rate > 99999.99 ||
      !Number.isInteger(Experience_Years) ||
      Experience_Years < 0 ||
      Experience_Years > 100
    ) {

      return res.status(400).json({
        message: 'Invalid profile details'
      });

    }

    // UPDATE DATABASE

    await db.execute(`
      UPDATE FREELANCER
      SET
        Full_Name = ?,
        Bio = ?,
        Hourly_Rate = ?,
        Experience_Years = ?
      WHERE Freelancer_ID = ?
    `, [
      Full_Name.trim(),
      Bio.trim(),
      Hourly_Rate,
      Experience_Years,
      req.user.id
    ]);

    // GET UPDATED PROFILE

    const [rows] = await db.execute(`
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
      WHERE Freelancer_ID = ?
    `, [req.user.id]);

    if (!rows.length) {
      return res.status(404).json({
        message: 'Profile not found'
      });
    }

    res.json({

      message: 'Profile updated successfully',

      profile: rows[0]

    });

  } catch (error) {

    console.error(error.message);

    res.status(500).json({
      message: 'Unable to update profile'
    });

  }

});


// ==========================================
// FREELANCER SKILL MANAGEMENT
// ==========================================

const skillLevels = [
  'Beginner',
  'Intermediate',
  'Advanced',
  'Expert'
];

function validSkillId(id) {
  return Number.isSafeInteger(id) &&
    id > 0 &&
    id <= 2147483647;
}

// GET SKILLS AND SKILL CATALOG

router.get('/skills', async (req, res) => {

  try {

    const freelancerId = req.user.id;

    const [skillCatalog] = await db.query(`
      SELECT
        Skill_ID,
        Skill_Name,
        Category,
        Description
      FROM AI_SKILL
      ORDER BY Skill_Name
    `);

    const [mySkills] = await db.execute(`
      SELECT
        fs.Freelancer_ID,
        fs.Skill_ID,
        fs.Proficiency_Level,
        s.Skill_Name,
        s.Category,
        s.Description
      FROM FREELANCER_SKILL fs
      JOIN AI_SKILL s
        ON fs.Skill_ID = s.Skill_ID
      WHERE fs.Freelancer_ID = ?
      ORDER BY s.Skill_Name
    `, [freelancerId]);

    res.json({
      skillCatalog,
      mySkills
    });

  } catch (error) {

    console.error(error.message);

    res.status(500).json({
      message: 'Unable to load skills'
    });

  }

});


// ADD NEW SKILL

router.post('/skills', async (req, res) => {

  try {

    const {
      Skill_ID,
      Proficiency_Level
    } = req.body || {};

    if (
      !validSkillId(Skill_ID) ||
      !skillLevels.includes(Proficiency_Level)
    ) {

      return res.status(400).json({
        message: 'Invalid skill or proficiency level'
      });

    }

    const [skills] = await db.execute(`
      SELECT Skill_ID
      FROM AI_SKILL
      WHERE Skill_ID = ?
    `, [Skill_ID]);

    if (!skills.length) {

      return res.status(404).json({
        message: 'Skill not found'
      });

    }

    await db.execute(`
      INSERT INTO FREELANCER_SKILL (
        Freelancer_ID,
        Skill_ID,
        Proficiency_Level
      )
      VALUES (?, ?, ?)
    `, [
      req.user.id,
      Skill_ID,
      Proficiency_Level
    ]);

    res.status(201).json({
      message: 'Skill added successfully'
    });

  } catch (error) {

    if (error.code === 'ER_DUP_ENTRY') {

      return res.status(409).json({
        message: 'You already have this skill'
      });

    }

    console.error(error.message);

    res.status(500).json({
      message: 'Unable to add skill'
    });

  }

});


// UPDATE SKILL PROFICIENCY

router.put('/skills/:id', async (req, res) => {

  try {

    const skillId = Number(req.params.id);

    const {
      Proficiency_Level
    } = req.body || {};

    if (
      !validSkillId(skillId) ||
      !skillLevels.includes(Proficiency_Level)
    ) {

      return res.status(400).json({
        message: 'Invalid skill or proficiency level'
      });

    }

    const [result] = await db.execute(`
      UPDATE FREELANCER_SKILL
      SET Proficiency_Level = ?
      WHERE Freelancer_ID = ?
      AND Skill_ID = ?
    `, [
      Proficiency_Level,
      req.user.id,
      skillId
    ]);

    if (result.affectedRows === 0) {

      const [rows] = await db.execute(`
        SELECT Skill_ID
        FROM FREELANCER_SKILL
        WHERE Freelancer_ID = ?
        AND Skill_ID = ?
      `, [req.user.id, skillId]);

      if (!rows.length) {
        return res.status(404).json({
          message: 'Your skill was not found'
        });
      }

    }

    res.json({
      message: 'Skill updated successfully'
    });

  } catch (error) {

    console.error(error.message);

    res.status(500).json({
      message: 'Unable to update skill'
    });

  }

});


// REMOVE SKILL

router.delete('/skills/:id', async (req, res) => {

  try {

    const skillId = Number(req.params.id);

    if (!validSkillId(skillId)) {

      return res.status(400).json({
        message: 'Invalid skill ID'
      });

    }

    const [result] = await db.execute(`
      DELETE FROM FREELANCER_SKILL
      WHERE Freelancer_ID = ?
      AND Skill_ID = ?
    `, [
      req.user.id,
      skillId
    ]);

    if (result.affectedRows === 0) {

      return res.status(404).json({
        message: 'Your skill was not found'
      });

    }

    res.json({
      message: 'Skill removed successfully'
    });

  } catch (error) {

    console.error(error.message);

    res.status(500).json({
      message: 'Unable to remove skill'
    });

  }

});



// ==========================================
// FREELANCER SERVICE MANAGEMENT
// ==========================================

// VALIDATE SERVICE DETAILS

function validateService(body) {

  const {
    Skill_ID,
    Service_Title,
    Description,
    Base_Price,
    Delivery_Days
  } = body || {};

  return (

    Number.isSafeInteger(Skill_ID) &&
    Skill_ID > 0 &&
    Skill_ID <= 2147483647 &&

    typeof Service_Title === 'string' &&
    Service_Title.trim().length > 0 &&
    Service_Title.trim().length <= 150 &&

    typeof Description === 'string' &&
    Description.trim().length > 0 &&
    Description.length <= 2000 &&

    typeof Base_Price === 'number' &&
    Number.isFinite(Base_Price) &&
    Base_Price > 0 &&
    Base_Price <= 99999.99 &&
    Math.abs(
      Base_Price * 100 -
      Math.round(Base_Price * 100)
    ) < 0.000001 &&

    Number.isInteger(Delivery_Days) &&
    Delivery_Days > 0 &&
    Delivery_Days <= 365

  );

}

function validServiceId(id) {

  return Number.isSafeInteger(id) &&
    id > 0 &&
    id <= 2147483647;

}


// GET MY SERVICES AND SKILL CATALOG

router.get('/services', async (req, res) => {

  try {

    const [myServices] = await db.execute(`
      SELECT
        s.Service_ID,
        s.Freelancer_ID,
        s.Skill_ID,
        s.Service_Title,
        s.Description,
        s.Base_Price,
        s.Delivery_Days,
        sk.Skill_Name,
        sk.Category
      FROM AI_SERVICE s
      JOIN AI_SKILL sk
        ON s.Skill_ID = sk.Skill_ID
      WHERE s.Freelancer_ID = ?
      ORDER BY s.Service_ID DESC
    `, [req.user.id]);

    const [skillCatalog] = await db.query(`
      SELECT
        Skill_ID,
        Skill_Name,
        Category
      FROM AI_SKILL
      ORDER BY Skill_Name
    `);

    res.json({

      myServices: myServices.map(service => ({
        ...service,
        Base_Price: Number(service.Base_Price)
      })),

      skillCatalog

    });

  } catch (error) {

    console.error(error.message);

    res.status(500).json({
      message: 'Unable to load services'
    });

  }

});


// CREATE NEW SERVICE

router.post('/services', async (req, res) => {

  try {

    if (!validateService(req.body)) {

      return res.status(400).json({
        message: 'Invalid service details'
      });

    }

    const {
      Skill_ID,
      Service_Title,
      Description,
      Base_Price,
      Delivery_Days
    } = req.body;

    const [skills] = await db.execute(`
      SELECT Skill_ID
      FROM AI_SKILL
      WHERE Skill_ID = ?
    `, [Skill_ID]);

    if (!skills.length) {

      return res.status(404).json({
        message: 'Skill not found'
      });

    }

    const [result] = await db.execute(`
      INSERT INTO AI_SERVICE (
        Freelancer_ID,
        Skill_ID,
        Service_Title,
        Description,
        Base_Price,
        Delivery_Days
      )
      VALUES (?, ?, ?, ?, ?, ?)
    `, [

      req.user.id,
      Skill_ID,
      Service_Title.trim(),
      Description.trim(),
      Base_Price,
      Delivery_Days

    ]);

    res.status(201).json({

      message: 'Service published successfully',

      serviceId: result.insertId

    });

  } catch (error) {

    console.error(error.message);

    res.status(500).json({
      message: 'Unable to publish service'
    });

  }

});


// UPDATE EXISTING SERVICE

router.put('/services/:id', async (req, res) => {

  try {

    const serviceId = Number(req.params.id);

    if (
      !validServiceId(serviceId) ||
      !validateService(req.body)
    ) {

      return res.status(400).json({
        message: 'Invalid service details'
      });

    }

    const {
      Skill_ID,
      Service_Title,
      Description,
      Base_Price,
      Delivery_Days
    } = req.body;

    const [skills] = await db.execute(`
      SELECT Skill_ID
      FROM AI_SKILL
      WHERE Skill_ID = ?
    `, [Skill_ID]);

    if (!skills.length) {

      return res.status(404).json({
        message: 'Skill not found'
      });

    }

    const [result] = await db.execute(`
      UPDATE AI_SERVICE
      SET
        Skill_ID = ?,
        Service_Title = ?,
        Description = ?,
        Base_Price = ?,
        Delivery_Days = ?
      WHERE Service_ID = ?
      AND Freelancer_ID = ?
    `, [

      Skill_ID,
      Service_Title.trim(),
      Description.trim(),
      Base_Price,
      Delivery_Days,
      serviceId,
      req.user.id

    ]);

    if (result.affectedRows === 0) {

      const [rows] = await db.execute(`
        SELECT Service_ID
        FROM AI_SERVICE
        WHERE Service_ID = ?
        AND Freelancer_ID = ?
      `, [serviceId, req.user.id]);

      if (!rows.length) {

        return res.status(404).json({
          message: 'Your service was not found'
        });

      }

    }

    res.json({
      message: 'Service updated successfully'
    });

  } catch (error) {

    console.error(error.message);

    res.status(500).json({
      message: 'Unable to update service'
    });

  }

});


// DELETE SERVICE

router.delete('/services/:id', async (req, res) => {

  try {

    const serviceId = Number(req.params.id);

    if (!validServiceId(serviceId)) {

      return res.status(400).json({
        message: 'Invalid service ID'
      });

    }

    const [result] = await db.execute(`
      DELETE FROM AI_SERVICE
      WHERE Service_ID = ?
      AND Freelancer_ID = ?
    `, [

      serviceId,
      req.user.id

    ]);

    if (result.affectedRows === 0) {

      return res.status(404).json({
        message: 'Your service was not found'
      });

    }

    res.json({
      message: 'Service deleted successfully'
    });

  } catch (error) {

    if (error.code === 'ER_ROW_IS_REFERENCED_2') {

      return res.status(409).json({
        message: 'This service is linked to other records'
      });

    }

    console.error(error.message);

    res.status(500).json({
      message: 'Unable to delete service'
    });

  }

});




// ==========================================
// PROJECT & PROPOSAL VALIDATION
// ==========================================

function validProposalId(id) {

  return Number.isSafeInteger(id) &&
    id > 0 &&
    id <= 2147483647;

}

function proposalError(status, message) {

  const error = new Error(message);
  error.status = status;

  return error;

}

function sendProposalError(res, error) {

  if (error.status) {

    return res.status(error.status).json({
      message: error.message
    });

  }

  if (error.code === 'ER_DUP_ENTRY') {

    return res.status(409).json({
      message: 'You already submitted a proposal for this project'
    });

  }

  console.error(error.message);

  return res.status(500).json({
    message: 'Unable to process proposal request'
  });

}


// ==========================================
// PROPOSAL TRANSACTION HELPER
// ==========================================

async function proposalTransaction(callback) {

  const connection = await db.getConnection();

  try {

    await connection.beginTransaction();

    const result = await callback(connection);

    await connection.commit();

    return result;

  } catch (error) {

    await connection.rollback();

    throw error;

  } finally {

    connection.release();

  }

}


// ==========================================
// BROWSE AVAILABLE PROJECTS
// ==========================================

router.get('/projects', async (req, res) => {

  try {

    const [rows] = await db.execute(`
      SELECT
        p.Project_ID,
        p.Client_ID,
        p.Title,
        p.Description,
        p.Budget,
        p.Deadline,
        p.Status,
        p.Posted_Date,
        c.Full_Name AS Client_Name,
        c.Organization_Name,
        r.Skill_ID,
        r.Requirement_Details

      FROM PROJECT p

      JOIN CLIENT c
        ON p.Client_ID = c.Client_ID

      LEFT JOIN PROJECT_REQUIREMENT r
        ON p.Project_ID = r.Project_ID

      WHERE p.Status = 'Open'
        AND p.Deadline >= CURDATE()

      ORDER BY
        p.Posted_Date DESC,
        p.Project_ID DESC,
        r.Skill_ID
    `);

    const projectsMap = new Map();

    for (const row of rows) {

      const {
        Skill_ID,
        Requirement_Details,
        ...project
      } = row;

      if (!projectsMap.has(project.Project_ID)) {

        projectsMap.set(project.Project_ID, {

          ...project,

          Description: project.Description || '',

          Budget: Number(project.Budget),

          Required_Skill_IDs: [],

          Requirement_Details: {}

        });

      }

      const current = projectsMap.get(
        project.Project_ID
      );

      if (Skill_ID !== null) {

        current.Required_Skill_IDs.push(
          Number(Skill_ID)
        );

        current.Requirement_Details[Skill_ID] =
          Requirement_Details || '';

      }

    }

    // ACTUAL AI SKILL CATALOG

    const [skillCatalog] = await db.execute(`
      SELECT
        Skill_ID,
        Skill_Name,
        Category,
        Description
      FROM AI_SKILL
      ORDER BY Skill_Name
    `);

    // LOGGED-IN FREELANCER'S PROPOSALS

    const [myProposals] = await db.execute(`
      SELECT
        Proposal_ID,
        Project_ID,
        Freelancer_ID,
        Proposal_Status
      FROM PROPOSAL
      WHERE Freelancer_ID = ?
    `, [req.user.id]);

    res.json({

      projects: Array.from(projectsMap.values()),

      skillCatalog,

      myProposals

    });

  } catch (error) {

    sendProposalError(res, error);

  }

});


// ==========================================
// GET MY PROPOSALS
// ==========================================

router.get('/proposals', async (req, res) => {

  try {

    const [rows] = await db.execute(`
      SELECT
        pr.Proposal_ID,
        pr.Project_ID,
        pr.Freelancer_ID,
        pr.Cover_Letter,
        pr.Bid_Amount,
        pr.Estimated_Days,
        pr.Proposal_Status,
        pr.Submitted_Date,

        p.Title AS Project_Title,
        p.Status AS Project_Status,
        p.Budget AS Project_Budget,
        p.Deadline,

        c.Full_Name AS Client_Name

      FROM PROPOSAL pr

      JOIN PROJECT p
        ON pr.Project_ID = p.Project_ID

      JOIN CLIENT c
        ON p.Client_ID = c.Client_ID

      WHERE pr.Freelancer_ID = ?

      ORDER BY
        pr.Submitted_Date DESC,
        pr.Proposal_ID DESC
    `, [req.user.id]);

    res.json({

      myProposals: rows.map(proposal => ({

        ...proposal,

        Bid_Amount: Number(proposal.Bid_Amount),

        Project_Budget:
          Number(proposal.Project_Budget)

      }))

    });

  } catch (error) {

    sendProposalError(res, error);

  }

});


// ==========================================
// SUBMIT A NEW PROPOSAL
// ==========================================

router.post('/proposals', async (req, res) => {

  try {

    const {
      Project_ID,
      Cover_Letter,
      Bid_Amount,
      Estimated_Days
    } = req.body || {};

    // VALIDATE PROPOSAL DETAILS

    if (

      !validProposalId(Project_ID) ||

      typeof Cover_Letter !== 'string' ||

      !Cover_Letter.trim() ||

      Cover_Letter.trim().length > 10000 ||

      !['number', 'string'].includes(typeof Bid_Amount) ||

      !/^\d{1,10}(\.\d{1,2})?$/.test(
        String(Bid_Amount)
      ) ||

      Number(Bid_Amount) <= 0 ||

      !Number.isInteger(Estimated_Days) ||

      Estimated_Days < 1 ||

      Estimated_Days > 365

    ) {

      throw proposalError(
        400,
        'Invalid proposal details'
      );

    }

    const proposalId = await proposalTransaction(
      async connection => {

        // LOCK PROJECT BEFORE SUBMITTING

        const [projects] = await connection.execute(`
          SELECT
            Project_ID,
            Status,
            Deadline >= CURDATE() AS Is_Available

          FROM PROJECT

          WHERE Project_ID = ?

          FOR UPDATE
        `, [Project_ID]);

        if (!projects.length) {

          throw proposalError(
            404,
            'Project not found'
          );

        }

        if (

          projects[0].Status !== 'Open' ||

          Number(projects[0].Is_Available) !== 1

        ) {

          throw proposalError(
            409,
            'This project is no longer available'
          );

        }

        // CHECK DUPLICATE PROPOSALS

        const [existing] = await connection.execute(`
          SELECT Proposal_ID
          FROM PROPOSAL
          WHERE Project_ID = ?
            AND Freelancer_ID = ?
          FOR UPDATE
        `, [Project_ID, req.user.id]);

        if (existing.length) {

          throw proposalError(
            409,
            'You already submitted a proposal for this project'
          );

        }

        // SAVE PROPOSAL

        const [result] = await connection.execute(`
          INSERT INTO PROPOSAL (
            Project_ID,
            Freelancer_ID,
            Cover_Letter,
            Bid_Amount,
            Estimated_Days,
            Proposal_Status,
            Submitted_Date
          )
          VALUES (?, ?, ?, ?, ?, 'Pending', NOW())
        `, [

          Project_ID,

          req.user.id,

          Cover_Letter.trim(),

          Number(Bid_Amount),

          Estimated_Days

        ]);

        return result.insertId;

      }
    );

    res.status(201).json({

      message: 'Proposal submitted successfully',

      proposalId

    });

  } catch (error) {

    sendProposalError(res, error);

  }

});


// ==========================================
// WITHDRAW PENDING PROPOSAL
// ==========================================

router.patch(
  '/proposals/:id/withdraw',
  async (req, res) => {

    try {

      const proposalId = Number(req.params.id);

      if (!validProposalId(proposalId)) {

        throw proposalError(
          400,
          'Invalid proposal ID'
        );

      }

      await proposalTransaction(
        async connection => {

          const [proposals] = await connection.execute(`
            SELECT Project_ID
            FROM PROPOSAL
            WHERE Proposal_ID = ?
              AND Freelancer_ID = ?
          `, [proposalId, req.user.id]);

          if (!proposals.length) {

            throw proposalError(
              404,
              'Proposal not found'
            );

          }

          // USE THE SAME PROJECT LOCK ORDER

          await connection.execute(`
            SELECT Project_ID
            FROM PROJECT
            WHERE Project_ID = ?
            FOR UPDATE
          `, [proposals[0].Project_ID]);

          const [result] = await connection.execute(`
            UPDATE PROPOSAL
            SET Proposal_Status = 'Withdrawn'
            WHERE Proposal_ID = ?
              AND Freelancer_ID = ?
              AND Proposal_Status = 'Pending'
          `, [proposalId, req.user.id]);

          if (!result.affectedRows) {

            throw proposalError(
              409,
              'Only pending proposals can be withdrawn'
            );

          }

        }
      );

      res.json({

        message: 'Proposal withdrawn successfully'

      });

    } catch (error) {

      sendProposalError(res, error);

    }

  }
);


// ==========================================
// GET FREELANCER ASSIGNMENTS
// ==========================================

router.get('/assignments', async (req, res) => {

  try {

    const [rows] = await db.execute(`
      SELECT
        a.Assignment_ID,
        a.Project_ID,
        a.Freelancer_ID,
        a.Proposal_ID,
        a.Start_Date,
        a.End_Date,
        a.Assignment_Status,
        p.Title AS Project_Title,
        p.Description,
        p.Status AS Project_Status,
        p.Deadline,
        c.Full_Name AS Client_Name,
        c.Organization_Name,
        pr.Bid_Amount,
        pr.Estimated_Days

      FROM PROJECT_ASSIGNMENT a

      JOIN PROJECT p
        ON a.Project_ID = p.Project_ID

      JOIN CLIENT c
        ON p.Client_ID = c.Client_ID

      JOIN PROPOSAL pr
        ON a.Proposal_ID = pr.Proposal_ID

      WHERE a.Freelancer_ID = ?

      ORDER BY a.Assignment_ID DESC
    `, [req.user.id]);

    res.json({

      assignments: rows.map(assignment => ({
        ...assignment,
        Bid_Amount: Number(assignment.Bid_Amount)
      }))

    });

  } catch (error) {

    sendProposalError(res, error);

  }

});


router.use(require('./workRecords')('freelancer'));

module.exports = router;

