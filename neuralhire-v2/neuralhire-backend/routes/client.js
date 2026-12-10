
const express = require('express');

const db = require('../config/db');

const {
  requireAuth,
  requireRole
} = require('../middleware/authMiddleware');

const router = express.Router();

// CLIENT AUTHENTICATION

router.use(
  requireAuth,
  requireRole('client')
);


// ==========================================
// CLIENT DASHBOARD
// ==========================================

router.get('/dashboard', async (req, res) => {

  try {

    const clientId = req.user.id;

    // CLIENT PROFILE

    const [profiles] = await db.execute(`
      SELECT
        Client_ID,
        Full_Name,
        Email,
        Organization_Name,
        Contact_Number,
        Country,
        Created_At
      FROM CLIENT
      WHERE Client_ID = ?
    `, [clientId]);

    if (!profiles.length) {

      return res.status(404).json({
        message: 'Client not found'
      });

    }

    // TOTAL PROJECTS

    const [totalProjects] = await db.execute(`
      SELECT COUNT(*) AS Total
      FROM PROJECT
      WHERE Client_ID = ?
    `, [clientId]);

    // ACTIVE PROJECTS

    const [activeProjects] = await db.execute(`
      SELECT COUNT(*) AS Total
      FROM PROJECT
      WHERE Client_ID = ?
      AND Status IN (
        'Open',
        'Assigned',
        'In Progress'
      )
    `, [clientId]);

    // COMPLETED PROJECTS

    const [completedProjects] = await db.execute(`
      SELECT COUNT(*) AS Total
      FROM PROJECT
      WHERE Client_ID = ?
      AND Status = 'Completed'
    `, [clientId]);

    // TOTAL PROPOSALS RECEIVED

    const [proposals] = await db.execute(`
      SELECT COUNT(*) AS Total
      FROM PROPOSAL pr
      JOIN PROJECT p
        ON pr.Project_ID = p.Project_ID
      WHERE p.Client_ID = ?
    `, [clientId]);

    // PENDING PROPOSALS

    const [pendingProposals] = await db.execute(`
      SELECT COUNT(*) AS Total
      FROM PROPOSAL pr
      JOIN PROJECT p
        ON pr.Project_ID = p.Project_ID
      WHERE p.Client_ID = ?
      AND pr.Proposal_Status = 'Pending'
    `, [clientId]);

    // TOTAL COMPLETED PAYMENTS

    const [payments] = await db.execute(`
      SELECT COALESCE(SUM(pay.Amount), 0)
        AS Total_Spent
      FROM PAYMENT pay
      JOIN PROJECT_ASSIGNMENT a
        ON pay.Assignment_ID = a.Assignment_ID
      JOIN PROJECT p
        ON a.Project_ID = p.Project_ID
      WHERE p.Client_ID = ?
      AND pay.Payment_Status = 'Completed'
    `, [clientId]);

    // RECENT PROJECTS

    const [recentProjects] = await db.execute(`
      SELECT
        Project_ID,
        Title,
        Description,
        Budget,
        Deadline,
        Status,
        Posted_Date
      FROM PROJECT
      WHERE Client_ID = ?
      ORDER BY Posted_Date DESC,
               Project_ID DESC
      LIMIT 5
    `, [clientId]);

    // API RESPONSE

    res.json({

      profile: profiles[0],

      stats: {

        totalProjects:
          Number(totalProjects[0].Total),

        activeProjects:
          Number(activeProjects[0].Total),

        completedProjects:
          Number(completedProjects[0].Total),

        proposalsReceived:
          Number(proposals[0].Total),

        pendingProposals:
          Number(pendingProposals[0].Total),

        totalSpent:
          Number(payments[0].Total_Spent)

      },

      recentProjects: recentProjects.map(project => ({

        ...project,

        Budget: Number(project.Budget)

      }))

    });

  } catch (error) {

    console.error(error.message);

    res.status(500).json({
      message: 'Unable to load client dashboard'
    });

  }

});


// ==========================================
// GET CLIENT PROFILE
// ==========================================

router.get('/profile', async (req, res) => {

  try {

    const [rows] = await db.execute(`
      SELECT
        Client_ID,
        Full_Name,
        Email,
        Organization_Name,
        Contact_Number,
        Country,
        Created_At
      FROM CLIENT
      WHERE Client_ID = ?
    `, [req.user.id]);

    if (!rows.length) {

      return res.status(404).json({
        message: 'Client profile not found'
      });

    }

    res.json({

      profile: rows[0]

    });

  } catch (error) {

    console.error(error.message);

    res.status(500).json({
      message: 'Unable to load client profile'
    });

  }

});


// ==========================================
// UPDATE CLIENT PROFILE
// ==========================================

router.put('/profile', async (req, res) => {

  try {

    const {
      Full_Name,
      Organization_Name = '',
      Contact_Number,
      Country
    } = req.body || {};

    // VALIDATE PROFILE DETAILS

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

      return res.status(400).json({
        message: 'Invalid client profile details'
      });

    }

    // UPDATE DATABASE

    await db.execute(`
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

      req.user.id

    ]);

    // GET UPDATED PROFILE

    const [rows] = await db.execute(`
      SELECT
        Client_ID,
        Full_Name,
        Email,
        Organization_Name,
        Contact_Number,
        Country,
        Created_At
      FROM CLIENT
      WHERE Client_ID = ?
    `, [req.user.id]);

    if (!rows.length) {

      return res.status(404).json({
        message: 'Client profile not found'
      });

    }

    res.json({

      message: 'Client profile updated successfully',

      profile: rows[0]

    });

  } catch (error) {

    console.error(error.message);

    res.status(500).json({
      message: 'Unable to update client profile'
    });

  }

});


// ==========================================
// PROJECT VALIDATION
// ==========================================

function projectError(status, message) {

  const error = new Error(message);
  error.status = status;

  return error;

}

function validProjectId(id) {

  return Number.isSafeInteger(id) &&
    id > 0 &&
    id <= 2147483647;

}

function validateProject(body = {}) {

  const {
    Title,
    Description,
    Budget,
    Deadline,
    Required_Skill_IDs,
    Requirement_Details = {}
  } = body || {};

  if (
    typeof Title !== 'string' ||
    !Title.trim() ||
    Title.trim().length > 150 ||

    typeof Description !== 'string' ||
    !Description.trim() ||
    Description.trim().length > 10000 ||

    !['number', 'string'].includes(typeof Budget) ||
    !/^\d{1,10}(\.\d{1,2})?$/.test(String(Budget)) ||
    Number(Budget) <= 0 ||

    typeof Deadline !== 'string' ||
    !/^\d{4}-\d{2}-\d{2}$/.test(Deadline) ||

    !Array.isArray(Required_Skill_IDs) ||
    Required_Skill_IDs.length === 0 ||
    Required_Skill_IDs.length > 100 ||

    !Required_Skill_IDs.every(validProjectId) ||

    new Set(Required_Skill_IDs).size !==
      Required_Skill_IDs.length ||

    !Requirement_Details ||
    typeof Requirement_Details !== 'object' ||
    Array.isArray(Requirement_Details)

  ) {

    throw projectError(
      400,
      'Invalid project details'
    );

  }

  const date = new Date(
    Deadline + 'T00:00:00Z'
  );

  if (
    Number.isNaN(date.getTime()) ||
    date.toISOString().slice(0, 10) !== Deadline
  ) {

    throw projectError(400, 'Invalid deadline');

  }

  const requirements = {};

  for (const id of Required_Skill_IDs) {

    const details = Requirement_Details[id] ?? '';

    if (
      typeof details !== 'string' ||
      details.length > 2000
    ) {

      throw projectError(
        400,
        'Invalid requirement details'
      );

    }

    requirements[id] = details.trim();

  }

  return {

    Title: Title.trim(),

    Description: Description.trim(),

    Budget: Number(Budget),

    Deadline,

    Required_Skill_IDs,

    Requirement_Details: requirements

  };

}


// ==========================================
// TRANSACTION HELPER
// ==========================================

async function projectTransaction(callback) {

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
// VALIDATE SKILLS AND DEADLINE
// ==========================================

async function checkProjectData(connection, data) {

  const [dates] = await connection.execute(`
    SELECT CURDATE() AS Today
  `);

  const today = dates[0].Today;

  if (data.Deadline < today) {

    throw projectError(
      400,
      'Deadline cannot be in the past'
    );

  }

  const placeholders =
    data.Required_Skill_IDs.map(() => '?').join(',');

  const [skills] = await connection.execute(`
    SELECT Skill_ID
    FROM AI_SKILL
    WHERE Skill_ID IN (${placeholders})
  `, data.Required_Skill_IDs);

  if (
    skills.length !== data.Required_Skill_IDs.length
  ) {

    throw projectError(
      400,
      'One or more selected skills are invalid'
    );

  }

  return today;

}


// ==========================================
// INSERT PROJECT REQUIREMENTS
// ==========================================

async function insertProjectRequirements(
  connection,
  projectId,
  data
) {

  for (const skillId of data.Required_Skill_IDs) {

    await connection.execute(`
      INSERT INTO PROJECT_REQUIREMENT (
        Project_ID,
        Skill_ID,
        Requirement_Details
      )
      VALUES (?, ?, ?)
    `, [

      projectId,

      skillId,

      data.Requirement_Details[skillId]

    ]);

  }

}


// ==========================================
// PROJECT ERROR RESPONSE
// ==========================================

function sendProjectError(res, error) {

  if (error.status) {

    return res.status(error.status).json({
      message: error.message
    });

  }

  console.error(error.message);

  return res.status(500).json({
    message: 'Unable to process project request'
  });

}


// ==========================================
// GET CLIENT PROJECTS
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
        r.Skill_ID,
        r.Requirement_Details,

        (
          SELECT COUNT(*)
          FROM PROPOSAL pr
          WHERE pr.Project_ID = p.Project_ID
        ) AS Proposal_Count

      FROM PROJECT p

      LEFT JOIN PROJECT_REQUIREMENT r
        ON p.Project_ID = r.Project_ID

      WHERE p.Client_ID = ?

      ORDER BY
        p.Posted_Date DESC,
        p.Project_ID DESC,
        r.Skill_ID
    `, [req.user.id]);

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

          Budget: Number(project.Budget),

          Proposal_Count:
            Number(project.Proposal_Count),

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

    // GET AVAILABLE AI SKILLS

    const [skillCatalog] = await db.execute(`
      SELECT
        Skill_ID,
        Skill_Name,
        Category,
        Description
      FROM AI_SKILL
      ORDER BY Skill_Name
    `);

    res.json({

      projects: Array.from(projectsMap.values()),

      skillCatalog

    });

  } catch (error) {

    sendProjectError(res, error);

  }

});


// ==========================================
// PUBLISH NEW PROJECT
// ==========================================

router.post('/projects', async (req, res) => {

  try {

    const data = validateProject(req.body);

    const projectId = await projectTransaction(
      async connection => {

        const today = await checkProjectData(
          connection,
          data
        );

        const [result] = await connection.execute(`
          INSERT INTO PROJECT (
            Client_ID,
            Title,
            Description,
            Budget,
            Deadline,
            Status,
            Posted_Date
          )
          VALUES (?, ?, ?, ?, ?, 'Open', ?)
        `, [

          req.user.id,

          data.Title,

          data.Description,

          data.Budget,

          data.Deadline,

          today

        ]);

        await insertProjectRequirements(

          connection,

          result.insertId,

          data

        );

        return result.insertId;

      }
    );

    res.status(201).json({

      message: 'Project published successfully',

      projectId

    });

  } catch (error) {

    sendProjectError(res, error);

  }

});


// ==========================================
// UPDATE EXISTING PROJECT
// ==========================================

router.put('/projects/:id', async (req, res) => {

  try {

    const projectId = Number(req.params.id);

    if (!validProjectId(projectId)) {

      throw projectError(400, 'Invalid project ID');

    }

    const data = validateProject(req.body);

    await projectTransaction(async connection => {

      // CHECK OWNERSHIP AND LOCK PROJECT

      const [projects] = await connection.execute(`
        SELECT Project_ID, Status
        FROM PROJECT
        WHERE Project_ID = ?
          AND Client_ID = ?
        FOR UPDATE
      `, [projectId, req.user.id]);

      if (!projects.length) {

        throw projectError(404, 'Project not found');

      }

      if (projects[0].Status !== 'Open') {

        throw projectError(
          409,
          'Only open projects can be edited'
        );

      }

      // CHECK EXISTING PROPOSALS

      const [proposals] = await connection.execute(`
        SELECT Proposal_ID
        FROM PROPOSAL
        WHERE Project_ID = ?
        LIMIT 1
        FOR UPDATE
      `, [projectId]);

      if (proposals.length) {

        throw projectError(
          409,
          'Projects with proposals cannot be edited'
        );

      }

      await checkProjectData(connection, data);

      // UPDATE PROJECT DETAILS

      await connection.execute(`
        UPDATE PROJECT
        SET
          Title = ?,
          Description = ?,
          Budget = ?,
          Deadline = ?
        WHERE Project_ID = ?
          AND Client_ID = ?
      `, [

        data.Title,

        data.Description,

        data.Budget,

        data.Deadline,

        projectId,

        req.user.id

      ]);

      // REPLACE OLD REQUIREMENTS

      await connection.execute(`
        DELETE FROM PROJECT_REQUIREMENT
        WHERE Project_ID = ?
      `, [projectId]);

      // SAVE UPDATED REQUIREMENTS

      await insertProjectRequirements(

        connection,

        projectId,

        data

      );

    });

    res.json({

      message: 'Project updated successfully'

    });

  } catch (error) {

    sendProjectError(res, error);

  }

});


// ==========================================
// GET CLIENT PROPOSALS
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
        f.Full_Name AS Freelancer_Name,
        f.Experience_Years,
        f.Profile_Status

      FROM PROPOSAL pr

      JOIN PROJECT p
        ON pr.Project_ID = p.Project_ID

      JOIN FREELANCER f
        ON pr.Freelancer_ID = f.Freelancer_ID

      WHERE p.Client_ID = ?

      ORDER BY
        pr.Submitted_Date DESC,
        pr.Proposal_ID DESC
    `, [req.user.id]);

    res.json({

      proposals: rows.map(proposal => ({
        ...proposal,
        Bid_Amount: Number(proposal.Bid_Amount)
      }))

    });

  } catch (error) {

    sendProjectError(res, error);

  }

});


// ==========================================
// ACCEPT OR REJECT PROPOSAL
// ==========================================

async function decideProposal(req, res, accept) {

  try {

    const proposalId = Number(req.params.id);

    if (!validProjectId(proposalId)) {

      throw projectError(
        400,
        'Invalid proposal ID'
      );

    }

    const assignmentId = await projectTransaction(
      async connection => {

        // CHECK CLIENT OWNERSHIP

        const [matches] = await connection.execute(`
          SELECT pr.Project_ID

          FROM PROPOSAL pr

          JOIN PROJECT p
            ON pr.Project_ID = p.Project_ID

          WHERE pr.Proposal_ID = ?
            AND p.Client_ID = ?
        `, [proposalId, req.user.id]);

        if (!matches.length) {

          throw projectError(
            404,
            'Proposal not found'
          );

        }

        const projectId = matches[0].Project_ID;

        // LOCK PROJECT

        const [projects] = await connection.execute(`
          SELECT
            Project_ID,
            Status,
            Deadline >= CURDATE() AS Is_Available

          FROM PROJECT

          WHERE Project_ID = ?
            AND Client_ID = ?

          FOR UPDATE
        `, [projectId, req.user.id]);

        if (!projects.length) {

          throw projectError(
            404,
            'Project not found'
          );

        }

        if (projects[0].Status !== 'Open') {

          throw projectError(
            409,
            'Project is no longer open'
          );

        }

        // LOCK SELECTED PROPOSAL

        const [proposals] = await connection.execute(`
          SELECT
            Proposal_ID,
            Freelancer_ID,
            Proposal_Status

          FROM PROPOSAL

          WHERE Proposal_ID = ?
            AND Project_ID = ?

          FOR UPDATE
        `, [proposalId, projectId]);

        if (!proposals.length) {

          throw projectError(
            404,
            'Proposal not found'
          );

        }

        const proposal = proposals[0];

        if (proposal.Proposal_Status !== 'Pending') {

          throw projectError(
            409,
            'Only pending proposals can be processed'
          );

        }

        // REJECT PROPOSAL

        if (!accept) {

          await connection.execute(`
            UPDATE PROPOSAL
            SET Proposal_Status = 'Rejected'
            WHERE Proposal_ID = ?
          `, [proposalId]);

          return null;

        }

        // CHECK PROJECT DEADLINE

        if (Number(projects[0].Is_Available) !== 1) {

          throw projectError(
            409,
            'Project deadline has expired'
          );

        }

        // CHECK FREELANCER STATUS

        const [freelancers] = await connection.execute(`
          SELECT Profile_Status
          FROM FREELANCER
          WHERE Freelancer_ID = ?
          FOR UPDATE
        `, [proposal.Freelancer_ID]);

        if (
          !freelancers.length ||
          freelancers[0].Profile_Status !== 'Approved'
        ) {

          throw projectError(
            409,
            'Freelancer is not approved'
          );

        }

        // CHECK EXISTING ASSIGNMENT

        const [assignments] = await connection.execute(`
          SELECT Assignment_ID
          FROM PROJECT_ASSIGNMENT
          WHERE Project_ID = ?
          FOR UPDATE
        `, [projectId]);

        if (assignments.length) {

          throw projectError(
            409,
            'Project is already assigned'
          );

        }

        // ACCEPT SELECTED PROPOSAL

        await connection.execute(`
          UPDATE PROPOSAL
          SET Proposal_Status = 'Accepted'
          WHERE Proposal_ID = ?
        `, [proposalId]);

        // REJECT OTHER PENDING PROPOSALS

        await connection.execute(`
          UPDATE PROPOSAL
          SET Proposal_Status = 'Rejected'
          WHERE Project_ID = ?
            AND Proposal_ID <> ?
            AND Proposal_Status = 'Pending'
        `, [projectId, proposalId]);

        // CREATE PROJECT ASSIGNMENT

        const [result] = await connection.execute(`
          INSERT INTO PROJECT_ASSIGNMENT (
            Project_ID,
            Freelancer_ID,
            Proposal_ID,
            Start_Date,
            End_Date,
            Assignment_Status
          )
          VALUES (
            ?, ?, ?, CURDATE(), NULL, 'In Progress'
          )
        `, [
          projectId,
          proposal.Freelancer_ID,
          proposalId
        ]);

        // UPDATE PROJECT STATUS

        await connection.execute(`
          UPDATE PROJECT
          SET Status = 'In Progress'
          WHERE Project_ID = ?
        `, [projectId]);

        return result.insertId;

      }
    );

    res.json({

      message: accept
        ? 'Proposal accepted successfully'
        : 'Proposal rejected successfully',

      ...(accept ? { assignmentId } : {})

    });

  } catch (error) {

    sendProjectError(res, error);

  }

}


// ==========================================
// ACCEPT PROPOSAL ROUTE
// ==========================================

router.patch('/proposals/:id/accept', (req, res) => {

  return decideProposal(req, res, true);

});


// ==========================================
// REJECT PROPOSAL ROUTE
// ==========================================

router.patch('/proposals/:id/reject', (req, res) => {

  return decideProposal(req, res, false);

});


// ==========================================
// GET CLIENT ASSIGNMENTS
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
        f.Full_Name AS Freelancer_Name,
        pr.Bid_Amount,
        pr.Estimated_Days

      FROM PROJECT_ASSIGNMENT a

      JOIN PROJECT p
        ON a.Project_ID = p.Project_ID

      JOIN FREELANCER f
        ON a.Freelancer_ID = f.Freelancer_ID

      JOIN PROPOSAL pr
        ON a.Proposal_ID = pr.Proposal_ID

      WHERE p.Client_ID = ?

      ORDER BY a.Assignment_ID DESC
    `, [req.user.id]);

    res.json({

      assignments: rows.map(assignment => ({
        ...assignment,
        Bid_Amount: Number(assignment.Bid_Amount)
      }))

    });

  } catch (error) {

    sendProjectError(res, error);

  }

});


// ==========================================
// COMPLETE PROJECT ASSIGNMENT
// ==========================================

router.patch(
  '/assignments/:id/complete',
  async (req, res) => {

    try {

      const assignmentId = Number(req.params.id);

      if (!validProjectId(assignmentId)) {

        throw projectError(
          400,
          'Invalid assignment ID'
        );

      }

      await projectTransaction(async connection => {

        // CHECK ASSIGNMENT OWNERSHIP

        const [matches] = await connection.execute(`
          SELECT a.Project_ID

          FROM PROJECT_ASSIGNMENT a

          JOIN PROJECT p
            ON a.Project_ID = p.Project_ID

          WHERE a.Assignment_ID = ?
            AND p.Client_ID = ?
        `, [assignmentId, req.user.id]);

        if (!matches.length) {

          throw projectError(
            404,
            'Assignment not found'
          );

        }

        const projectId = matches[0].Project_ID;

        // LOCK PROJECT FIRST

        const [projects] = await connection.execute(`
          SELECT Status
          FROM PROJECT
          WHERE Project_ID = ?
            AND Client_ID = ?
          FOR UPDATE
        `, [projectId, req.user.id]);

        if (
          !projects.length ||
          !['Assigned', 'In Progress'].includes(
            projects[0].Status
          )
        ) {

          throw projectError(
            409,
            'Project cannot be completed'
          );

        }

        // LOCK ASSIGNMENT

        const [assignments] = await connection.execute(`
          SELECT
            Assignment_Status,
            Start_Date <= CURDATE() AS Has_Started

          FROM PROJECT_ASSIGNMENT

          WHERE Assignment_ID = ?
            AND Project_ID = ?

          FOR UPDATE
        `, [assignmentId, projectId]);

        if (
          !assignments.length ||
          !['Assigned', 'In Progress'].includes(
            assignments[0].Assignment_Status
          ) ||
          Number(assignments[0].Has_Started) !== 1
        ) {

          throw projectError(
            409,
            'Assignment cannot be completed'
          );

        }

        // COMPLETE ASSIGNMENT

        await connection.execute(`
          UPDATE PROJECT_ASSIGNMENT
          SET
            Assignment_Status = 'Completed',
            End_Date = CURDATE()
          WHERE Assignment_ID = ?
        `, [assignmentId]);

        // COMPLETE PROJECT

        await connection.execute(`
          UPDATE PROJECT
          SET Status = 'Completed'
          WHERE Project_ID = ?
        `, [projectId]);

      });

      res.json({

        message: 'Project completed successfully'

      });

    } catch (error) {

      sendProjectError(res, error);

    }

  }
);


router.use(require('./workRecords')('client'));

module.exports = router;

