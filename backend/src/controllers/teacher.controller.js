const bcrypt = require('bcryptjs');
const { pool } = require('../config/database');

async function listTeachers(req, res, next) {
  try {
    const result = await pool.query(
      `SELECT
        u.id,
        u.full_name AS "fullName",
        u.email,
        u.status,
        u.created_at AS "createdAt"
       FROM users u
       JOIN user_roles ur ON ur.user_id = u.id
       JOIN roles r ON r.id = ur.role_id
       WHERE u.institute_id = $1
         AND r.name = 'teacher'
       ORDER BY u.full_name ASC`,
      [req.user.instituteId]
    );

    return res.status(200).json({
      success: true,
      message: 'Teachers retrieved successfully.',
      data: {
        teachers: result.rows,
        total: result.rowCount,
      },
    });
  } catch (error) {
    return next(error);
  }
}

async function createTeacher(req, res, next) {
  const client = await pool.connect();
  let transactionStarted = false;

  try {
    const {
      fullName,
      email,
      password,
    } = req.body;

    const passwordHash = await bcrypt.hash(password, 12);

    await client.query('BEGIN');
    transactionStarted = true;

    const roleResult = await client.query(
      `SELECT id FROM roles WHERE name = 'teacher'`
    );

    if (roleResult.rowCount !== 1) {
      throw new Error('Teacher role is not configured.');
    }

    const userResult = await client.query(
      `INSERT INTO users (
        institute_id,
        full_name,
        email,
        password_hash,
        status
      )
      VALUES ($1, $2, $3, $4, 'active')
      RETURNING
        id,
        full_name AS "fullName",
        email,
        status,
        created_at AS "createdAt"`,
      [
        req.user.instituteId,
        fullName,
        email,
        passwordHash,
      ]
    );

    const teacher = userResult.rows[0];

    await client.query(
      `INSERT INTO user_roles (user_id, role_id)
       VALUES ($1, $2)`,
      [teacher.id, roleResult.rows[0].id]
    );

    await client.query('COMMIT');
    transactionStarted = false;

    return res.status(201).json({
      success: true,
      message: 'Teacher account created successfully.',
      data: { teacher },
    });
  } catch (error) {
    if (transactionStarted) {
      await client.query('ROLLBACK').catch(() => {});
    }

    if (error.code === '23505') {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists in your institute.',
      });
    }

    if (error.message === 'Teacher role is not configured.') {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }

    return next(error);
  } finally {
    client.release();
  }
}

async function updateTeacherStatus(req, res, next) {
  try {
    const { id } = req.validatedParams;
    const { status } = req.body;

    const result = await pool.query(
      `UPDATE users u
       SET status = $3
       WHERE u.id = $1
         AND u.institute_id = $2
         AND EXISTS (
           SELECT 1
           FROM user_roles ur
           JOIN roles r ON r.id = ur.role_id
           WHERE ur.user_id = u.id
             AND r.name = 'teacher'
         )
       RETURNING
         u.id,
         u.full_name AS "fullName",
         u.email,
         u.status`,
      [id, req.user.instituteId, status]
    );

    if (result.rowCount !== 1) {
      return res.status(404).json({
        success: false,
        message: 'Teacher not found in this institute.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Teacher status updated successfully.',
      data: {
        teacher: result.rows[0],
      },
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  listTeachers,
  createTeacher,
  updateTeacherStatus,
};