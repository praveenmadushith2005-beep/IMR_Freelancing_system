const express = require('express');
const db = require('../config/db');

// ERROR HELPER

function fail(status, message) {

  const error = new Error(message);
  error.status = status;

  throw error;

}

// ID VALIDATION

function validId(id) {

  return Number.isSafeInteger(id) &&
    id > 0 &&
    id <= 2147483647;

}

// TRANSACTION HELPER

async function transaction(callback) {

  const connection = await db.getConnection();

  try {

    await connection.query(
  'SET TRANSACTION ISOLATION LEVEL READ COMMITTED'
);

await connection.beginTransaction();
    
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

// ERROR HANDLING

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
          message: 'Record already exists'
        });

      }

      console.error(error.message);

      res.status(500).json({
        message: 'Unable to process request'
      });

    }

  };

}

// SHARED CLIENT / FREELANCER ROUTER

function createWorkRecordsRouter(role) {

  if (!['client', 'freelancer'].includes(role)) {

    throw new Error('Invalid workspace role');

  }

  const router = express.Router();

  const isClient = role === 'client';

  const owner = isClient
    ? 'p.Client_ID'
    : 'a.Freelancer_ID';

  const reviewerType = isClient
    ? 'Client'
    : 'Freelancer';


  // CHECK AND LOCK COMPLETED ASSIGNMENT

  async function lockCompletedAssignment(
    connection,
    assignmentId,
    userId
  ) {

    const [matches] = await connection.execute(`
      SELECT a.Project_ID
      FROM PROJECT_ASSIGNMENT a
      JOIN PROJECT p
        ON a.Project_ID = p.Project_ID
      WHERE a.Assignment_ID = ?
        AND ${owner} = ?
    `, [assignmentId, userId]);

    if (!matches.length) {

      fail(404, 'Assignment not found');

    }

    const projectId = matches[0].Project_ID;

    // LOCK PROJECT FIRST

    const [projects] = await connection.execute(`
      SELECT Client_ID, Status
      FROM PROJECT
      WHERE Project_ID = ?
      FOR UPDATE
    `, [projectId]);

    if (!projects.length) {

      fail(404, 'Project not found');

    }

    if (
      isClient &&
      Number(projects[0].Client_ID) !== Number(userId)
    ) {

      fail(404, 'Assignment not found');

    }

    // LOCK ASSIGNMENT

    const [assignments] = await connection.execute(`
      SELECT
        Assignment_ID,
        Project_ID,
        Freelancer_ID,
        Proposal_ID,
        Assignment_Status
      FROM PROJECT_ASSIGNMENT
      WHERE Assignment_ID = ?
        AND Project_ID = ?
      FOR UPDATE
    `, [assignmentId, projectId]);

    if (!assignments.length) {

      fail(404, 'Assignment not found');

    }

    const assignment = assignments[0];

    if (
      !isClient &&
      Number(assignment.Freelancer_ID) !== Number(userId)
    ) {

      fail(404, 'Assignment not found');

    }

    if (
      assignment.Assignment_Status !== 'Completed' ||
      projects[0].Status !== 'Completed'
    ) {

      fail(409, 'Project must be completed first');

    }

    return assignment;

  }


  // ==========================================
  // GET PAYMENTS
  // ==========================================

  router.get('/payments', handle(async (req, res) => {

    const [payments] = await db.execute(`
      SELECT
        pay.Payment_ID,
        pay.Assignment_ID,
        pay.Amount,
        pay.Payment_Method,
        pay.Payment_Status,
        pay.Payment_Date,
        p.Title AS Project_Title,
        c.Full_Name AS Client_Name,
        f.Full_Name AS Freelancer_Name

      FROM PAYMENT pay

      JOIN PROJECT_ASSIGNMENT a
        ON pay.Assignment_ID = a.Assignment_ID

      JOIN PROJECT p
        ON a.Project_ID = p.Project_ID

      JOIN CLIENT c
        ON p.Client_ID = c.Client_ID

      JOIN FREELANCER f
        ON a.Freelancer_ID = f.Freelancer_ID

      WHERE ${owner} = ?

      ORDER BY pay.Payment_ID DESC
    `, [req.user.id]);

    let payableAssignments = [];

    if (isClient) {

      const [rows] = await db.execute(`
        SELECT
          a.Assignment_ID,
          p.Title AS Project_Title,
          f.Full_Name AS Freelancer_Name,
          pr.Bid_Amount,

          COALESCE(pay.Paid_Amount, 0)
            AS Paid_Amount,

          pr.Bid_Amount -
            COALESCE(pay.Paid_Amount, 0)
            AS Outstanding_Amount

        FROM PROJECT_ASSIGNMENT a

        JOIN PROJECT p
          ON a.Project_ID = p.Project_ID

        JOIN FREELANCER f
          ON a.Freelancer_ID = f.Freelancer_ID

        JOIN PROPOSAL pr
          ON a.Proposal_ID = pr.Proposal_ID

        LEFT JOIN (
          SELECT
            Assignment_ID,
            SUM(
              CASE
                WHEN Payment_Status = 'Completed'
                THEN Amount
                ELSE 0
              END
            ) AS Paid_Amount,

            SUM(
              CASE
                WHEN Payment_Status = 'Pending'
                THEN 1
                ELSE 0
              END
            ) AS Pending_Count

          FROM PAYMENT
          GROUP BY Assignment_ID
        ) pay
          ON a.Assignment_ID = pay.Assignment_ID

        WHERE p.Client_ID = ?

          AND a.Assignment_Status = 'Completed'

          AND p.Status = 'Completed'

          AND pr.Bid_Amount >
            COALESCE(pay.Paid_Amount, 0)

          AND COALESCE(pay.Pending_Count, 0) = 0

        ORDER BY a.Assignment_ID DESC
      `, [req.user.id]);

      payableAssignments = rows;

    }

    res.json({

      payments: payments.map(payment => ({
        ...payment,
        Amount: Number(payment.Amount)
      })),

      payableAssignments: payableAssignments.map(item => ({
        ...item,
        Bid_Amount: Number(item.Bid_Amount),
        Paid_Amount: Number(item.Paid_Amount),
        Outstanding_Amount: Number(item.Outstanding_Amount)
      }))

    });

  }));


  // ==========================================
  // RECORD SIMULATED PAYMENT - CLIENT ONLY
  // ==========================================

  if (isClient) {

    router.post('/payments', handle(async (req, res) => {

      const { Assignment_ID } = req.body || {};

      if (!validId(Assignment_ID)) {

        fail(400, 'Invalid assignment ID');

      }

      const paymentId = await transaction(
        async connection => {

          const assignment = await lockCompletedAssignment(

            connection,

            Assignment_ID,

            req.user.id

          );

          // CALCULATE REMAINING PAYMENT

          const [rows] = await connection.execute(`
            SELECT
              pr.Bid_Amount -
              COALESCE((
                SELECT SUM(Amount)
                FROM PAYMENT
                WHERE Assignment_ID = ?
                  AND Payment_Status = 'Completed'
              ), 0) AS Outstanding_Amount,

              EXISTS (
                SELECT 1
                FROM PAYMENT
                WHERE Assignment_ID = ?
                  AND Payment_Status = 'Pending'
              ) AS Has_Pending

            FROM PROPOSAL pr

            WHERE pr.Proposal_ID = ?
          `, [

            Assignment_ID,

            Assignment_ID,

            assignment.Proposal_ID

          ]);

          if (!rows.length) {

            fail(409, 'Contract details not found');

          }

          if (Number(rows[0].Has_Pending) === 1) {

            fail(409, 'A pending payment already exists');

          }

          const amount = rows[0].Outstanding_Amount;

          if (
            !Number.isFinite(Number(amount)) ||
            Number(amount) <= 0
          ) {

            fail(409, 'Assignment is already fully paid');

          }

          // INSERT SIMULATED PAYMENT RECORD

          const [result] = await connection.execute(`
            INSERT INTO PAYMENT (
              Assignment_ID,
              Amount,
              Payment_Method,
              Payment_Status,
              Payment_Date
            )
            VALUES (
              ?, ?, 'Bank Transfer', 'Completed', NOW()
            )
          `, [Assignment_ID, amount]);

          return result.insertId;

        }
      );

      res.status(201).json({

        message: 'Simulated payment recorded successfully',

        paymentId,

        simulated: true

      });

    }));

  }


  // ==========================================
  // GET REVIEWS
  // ==========================================

  router.get('/reviews', handle(async (req, res) => {

    const [reviews] = await db.execute(`
      SELECT
        r.Review_ID,
        r.Assignment_ID,
        r.Reviewer_Type,
        r.Rating,
        r.Comment,
        r.Review_Date,
        p.Title AS Project_Title,

        CASE
          WHEN r.Reviewer_Type = 'Client'
          THEN c.Full_Name
          ELSE f.Full_Name
        END AS Reviewer_Name,

        CASE
          WHEN r.Reviewer_Type = 'Client'
          THEN f.Full_Name
          ELSE c.Full_Name
        END AS Reviewed_Name

      FROM REVIEW r

      JOIN PROJECT_ASSIGNMENT a
        ON r.Assignment_ID = a.Assignment_ID

      JOIN PROJECT p
        ON a.Project_ID = p.Project_ID

      JOIN CLIENT c
        ON p.Client_ID = c.Client_ID

      JOIN FREELANCER f
        ON a.Freelancer_ID = f.Freelancer_ID

      WHERE ${owner} = ?

      ORDER BY r.Review_ID DESC
    `, [req.user.id]);


    // COMPLETED PROJECTS WITHOUT OWN REVIEW

    const [reviewableAssignments] = await db.execute(`
      SELECT
        a.Assignment_ID,
        a.Project_ID,
        p.Title AS Project_Title,
        c.Full_Name AS Client_Name,
        f.Full_Name AS Freelancer_Name

      FROM PROJECT_ASSIGNMENT a

      JOIN PROJECT p
        ON a.Project_ID = p.Project_ID

      JOIN CLIENT c
        ON p.Client_ID = c.Client_ID

      JOIN FREELANCER f
        ON a.Freelancer_ID = f.Freelancer_ID

      WHERE ${owner} = ?

        AND a.Assignment_Status = 'Completed'

        AND p.Status = 'Completed'

        AND NOT EXISTS (
          SELECT 1
          FROM REVIEW r
          WHERE r.Assignment_ID = a.Assignment_ID
            AND r.Reviewer_Type = ?
        )

      ORDER BY a.Assignment_ID DESC
    `, [req.user.id, reviewerType]);

    res.json({

      reviews,

      reviewableAssignments

    });

  }));


  // ==========================================
  // SUBMIT REVIEW
  // ==========================================

  router.post('/reviews', handle(async (req, res) => {

    const {
      Assignment_ID,
      Rating,
      Comment
    } = req.body || {};

    if (

      !validId(Assignment_ID) ||

      !Number.isInteger(Rating) ||

      Rating < 1 ||

      Rating > 5 ||

      typeof Comment !== 'string' ||

      !Comment.trim() ||

      Comment.trim().length > 2000

    ) {

      fail(400, 'Invalid review details');

    }

    const reviewId = await transaction(
      async connection => {

        await lockCompletedAssignment(

          connection,

          Assignment_ID,

          req.user.id

        );

        // PREVENT DUPLICATE REVIEW

        const [existing] = await connection.execute(`
          SELECT Review_ID
          FROM REVIEW
          WHERE Assignment_ID = ?
            AND Reviewer_Type = ?
          FOR UPDATE
        `, [Assignment_ID, reviewerType]);

        if (existing.length) {

          fail(409, 'You already reviewed this project');

        }

        // SAVE REVIEW

        const [result] = await connection.execute(`
          INSERT INTO REVIEW (
            Assignment_ID,
            Reviewer_Type,
            Rating,
            Comment,
            Review_Date
          )
          VALUES (?, ?, ?, ?, NOW())
        `, [

          Assignment_ID,

          reviewerType,

          Rating,

          Comment.trim()

        ]);

        return result.insertId;

      }
    );

    res.status(201).json({

      message: 'Review submitted successfully',

      reviewId

    });

  }));

  return router;

}

module.exports = createWorkRecordsRouter;