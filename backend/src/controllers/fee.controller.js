const { pool } = require('../config/database');

async function listFees(req, res, next) {
  try {
    const result = await pool.query(
      `SELECT
        fi.id,
        fi.student_id AS "studentId",
        s.full_name AS "studentName",
        s.course,
        fi.title,
        fi.amount::float8 AS amount,
        fi.due_date::text AS "dueDate",

        COALESCE(SUM(fp.amount), 0)::float8 AS "paidAmount",

        GREATEST(
          fi.amount - COALESCE(SUM(fp.amount), 0),
          0
        )::float8 AS "balanceAmount",

        CASE
          WHEN COALESCE(SUM(fp.amount), 0) >= fi.amount
            THEN 'paid'
          WHEN COALESCE(SUM(fp.amount), 0) > 0
            THEN 'partial'
          WHEN fi.due_date < CURRENT_DATE
            THEN 'overdue'
          ELSE 'pending'
        END AS status,

        fi.created_at AS "createdAt"

       FROM fee_items fi

       JOIN students s
         ON s.id = fi.student_id
         AND s.institute_id = fi.institute_id

       LEFT JOIN fee_payments fp
         ON fp.fee_item_id = fi.id
         AND fp.institute_id = fi.institute_id

       WHERE fi.institute_id = $1

       GROUP BY fi.id, s.id

       ORDER BY fi.due_date ASC, fi.created_at DESC`,
      [req.user.instituteId]
    );

    const fees = result.rows;

    const summary = {
      totalFees: fees.length,
      totalAmount: 0,
      collectedAmount: 0,
      outstandingAmount: 0,
      overdueCount: 0,
    };

    for (const fee of fees) {
      summary.totalAmount += fee.amount;
      summary.collectedAmount += fee.paidAmount;
      summary.outstandingAmount += fee.balanceAmount;

      if (fee.status === 'overdue') {
        summary.overdueCount += 1;
      }
    }

    summary.totalAmount = Number(summary.totalAmount.toFixed(2));
    summary.collectedAmount = Number(summary.collectedAmount.toFixed(2));
    summary.outstandingAmount = Number(summary.outstandingAmount.toFixed(2));

    return res.status(200).json({
      success: true,
      message: 'Fee records retrieved successfully.',
      data: {
        fees,
        summary,
      },
    });
  } catch (error) {
    return next(error);
  }
}

async function createFee(req, res, next) {
  try {
    const {
      studentId,
      title,
      amount,
      dueDate,
    } = req.body;

    const student = await pool.query(
      `SELECT id
       FROM students
       WHERE id = $1
         AND institute_id = $2
         AND status = 'active'`,
      [studentId, req.user.instituteId]
    );

    if (student.rowCount !== 1) {
      return res.status(404).json({
        success: false,
        message: 'Active student not found in this institute.',
      });
    }

    const result = await pool.query(
      `INSERT INTO fee_items (
        institute_id,
        student_id,
        title,
        amount,
        due_date,
        created_by
      )
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING
        id,
        student_id AS "studentId",
        title,
        amount::float8 AS amount,
        due_date::text AS "dueDate",
        created_at AS "createdAt"`,
      [
        req.user.instituteId,
        studentId,
        title,
        amount.toFixed(2),
        dueDate,
        req.user.id,
      ]
    );

    return res.status(201).json({
      success: true,
      message: 'Fee assigned successfully.',
      data: {
        fee: result.rows[0],
      },
    });
  } catch (error) {
    return next(error);
  }
}

async function recordPayment(req, res, next) {
  const client = await pool.connect();
  let transactionStarted = false;

  try {
    const { id } = req.validatedParams;
    const {
      amount,
      paymentDate,
      method,
      reference,
    } = req.body;

    await client.query('BEGIN');
    transactionStarted = true;

    const feeResult = await client.query(
      `SELECT id, amount
       FROM fee_items
       WHERE id = $1
         AND institute_id = $2
       FOR UPDATE`,
      [id, req.user.instituteId]
    );

    if (feeResult.rowCount !== 1) {
      await client.query('ROLLBACK');
      transactionStarted = false;

      return res.status(404).json({
        success: false,
        message: 'Fee record not found.',
      });
    }

    const paidResult = await client.query(
      `SELECT COALESCE(SUM(amount), 0)::numeric AS paid
       FROM fee_payments
       WHERE fee_item_id = $1
         AND institute_id = $2`,
      [id, req.user.instituteId]
    );

    const totalCents = Math.round(Number(feeResult.rows[0].amount) * 100);
    const paidCents = Math.round(Number(paidResult.rows[0].paid) * 100);
    const paymentCents = Math.round(amount * 100);

    const balanceCents = Math.max(0, totalCents - paidCents);

    if (paymentCents > balanceCents) {
      await client.query('ROLLBACK');
      transactionStarted = false;

      return res.status(400).json({
        success: false,
        message: 'Payment exceeds the remaining fee balance.',
      });
    }

    const paymentResult = await client.query(
      `INSERT INTO fee_payments (
        institute_id,
        fee_item_id,
        amount,
        payment_date,
        method,
        reference,
        received_by
      )
      VALUES (
        $1,
        $2,
        $3,
        COALESCE($4::date, CURRENT_DATE),
        $5,
        $6,
        $7
      )
      RETURNING
        id,
        fee_item_id AS "feeItemId",
        amount::float8 AS amount,
        payment_date::text AS "paymentDate",
        method,
        reference,
        created_at AS "createdAt"`,
      [
        req.user.instituteId,
        id,
        amount.toFixed(2),
        paymentDate || null,
        method,
        reference || null,
        req.user.id,
      ]
    );

    await client.query('COMMIT');
    transactionStarted = false;

    return res.status(201).json({
      success: true,
      message: 'Payment recorded successfully.',
      data: {
        payment: paymentResult.rows[0],
        remainingBalance: Number(
          ((balanceCents - paymentCents) / 100).toFixed(2)
        ),
      },
    });
  } catch (error) {
    if (transactionStarted) {
      await client.query('ROLLBACK').catch(() => {});
    }

    return next(error);
  } finally {
    client.release();
  }
}

module.exports = {
  listFees,
  createFee,
  recordPayment,
};