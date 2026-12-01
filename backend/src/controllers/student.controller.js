const { pool } = require('../config/database');

const STUDENT_SELECT = `
  id,
  admission_number AS "admissionNumber",
  full_name AS "fullName",
  email,
  phone,
  course,
  status,
  admission_date AS "admissionDate",
  created_at AS "createdAt",
  updated_at AS "updatedAt"
`;

function nullable(value) {
  return value === undefined || value === '' ? null : value;
}

function handleDatabaseError(error, res) {
  if (error.code === '23505') {
    return res.status(409).json({
      success: false,
      message: 'A student with this admission number or email already exists in this institute.',
    });
  }

  if (error.code === '22007' || error.code === '22008') {
    return res.status(400).json({
      success: false,
      message: 'Invalid date value.',
    });
  }

  if (error.code === '22007' || error.code === '22008') {
    return res.status(400).json({
      success: false,
      message: 'Invalid date value.',
    });
  }

  console.error('Student database error:', error.message);

  return res.status(500).json({
    success: false,
    message: 'Unable to process the student request.',
  });
}

async function listStudents(req, res, next) {
  try {
    const {
      search,
      status,
      page,
      limit,
    } = req.validatedQuery;

    const conditions = ['institute_id = $1'];
    const values = [req.user.instituteId];

    if (search) {
      values.push(`%${search}%`);
      const index = values.length;

      conditions.push(`
        (
          full_name ILIKE $${index}
          OR COALESCE(email, '') ILIKE $${index}
          OR course ILIKE $${index}
          OR COALESCE(admission_number, '') ILIKE $${index}
        )
      `);
    }

    if (status) {
      values.push(status);
      conditions.push(`status = $${values.length}`);
    }

    const whereClause = conditions.join(' AND ');

    const countResult = await pool.query(
      `SELECT COUNT(*) AS total
       FROM students
       WHERE ${whereClause}`,
      values
    );

    const total = Number(countResult.rows[0].total);
    const offset = (page - 1) * limit;

    const resultValues = [...values, limit, offset];

    const studentsResult = await pool.query(
      `SELECT ${STUDENT_SELECT}
       FROM students
       WHERE ${whereClause}
       ORDER BY created_at DESC
       LIMIT $${resultValues.length - 1}
       OFFSET $${resultValues.length}`,
      resultValues
    );

    return res.status(200).json({
      success: true,
      message: 'Students retrieved successfully.',
      data: {
        students: studentsResult.rows,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    return next(error);
  }
}

async function getStudent(req, res, next) {
  try {
    const { id } = req.validatedParams;

    const result = await pool.query(
      `SELECT ${STUDENT_SELECT}
       FROM students
       WHERE id = $1 AND institute_id = $2`,
      [id, req.user.instituteId]
    );

    if (result.rowCount !== 1) {
      return res.status(404).json({
        success: false,
        message: 'Student not found.',
      });
    }

    return res.status(200).json({
      success: true,
      data: {
        student: result.rows[0],
      },
    });
  } catch (error) {
    return next(error);
  }
}

async function createStudent(req, res, next) {
  try {
    const {
      admissionNumber,
      fullName,
      email,
      phone,
      course,
      status,
      admissionDate,
    } = req.body;

    const result = await pool.query(
      `INSERT INTO students (
        institute_id,
        admission_number,
        full_name,
        email,
        phone,
        course,
        status,
        admission_date,
        created_by,
        updated_by
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $9)
      RETURNING ${STUDENT_SELECT}`,
      [
        req.user.instituteId,
        nullable(admissionNumber),
        fullName,
        nullable(email),
        nullable(phone),
        course,
        status,
        nullable(admissionDate),
        req.user.id,
      ]
    );

    return res.status(201).json({
      success: true,
      message: 'Student created successfully.',
      data: {
        student: result.rows[0],
      },
    });
  } catch (error) {
    if (error.code === '23505' || error.code === '22007' || error.code === '22008') {
      return handleDatabaseError(error, res);
    }

    return next(error);
  }
}

async function updateStudent(req, res, next) {
  try {
    const { id } = req.validatedParams;
    const body = req.body;

    const columnMap = {
      admissionNumber: 'admission_number',
      fullName: 'full_name',
      email: 'email',
      phone: 'phone',
      course: 'course',
      status: 'status',
      admissionDate: 'admission_date',
    };

    const values = [id, req.user.instituteId];
    const assignments = [];

    for (const [field, column] of Object.entries(columnMap)) {
      if (Object.prototype.hasOwnProperty.call(body, field)) {
        values.push(
          ['admissionNumber', 'email', 'phone'].includes(field)
            ? nullable(body[field])
            : body[field]
        );

        assignments.push(`${column} = $${values.length}`);
      }
    }

    values.push(req.user.id);

    assignments.push(`updated_by = $${values.length}`);

    const result = await pool.query(
      `UPDATE students
       SET ${assignments.join(', ')}
       WHERE id = $1 AND institute_id = $2
       RETURNING ${STUDENT_SELECT}`,
      values
    );

    if (result.rowCount !== 1) {
      return res.status(404).json({
        success: false,
        message: 'Student not found.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Student updated successfully.',
      data: {
        student: result.rows[0],
      },
    });
  } catch (error) {
    if (error.code === '23505' || error.code === '22007' || error.code === '22008') {
      return handleDatabaseError(error, res);
    }

    return next(error);
  }
}

async function deleteStudent(req, res, next) {
  try {
    const { id } = req.validatedParams;

    const result = await pool.query(
      `DELETE FROM students
       WHERE id = $1 AND institute_id = $2
       RETURNING id`,
      [id, req.user.instituteId]
    );

    if (result.rowCount !== 1) {
      return res.status(404).json({
        success: false,
        message: 'Student not found.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Student deleted successfully.',
      data: {
        id: result.rows[0].id,
      },
    });
  } catch (error) {
    return next(error);
  }
}


async function getStudentStats(req, res, next) {
  try {
    const result = await pool.query(
      `SELECT
        COUNT(*)::int AS "totalStudents",
        COUNT(*) FILTER (WHERE status = 'active')::int AS "activeStudents",
        COUNT(*) FILTER (WHERE status = 'inactive')::int AS "inactiveStudents"
       FROM students
       WHERE institute_id = $1`,
      [req.user.instituteId]
    );

    return res.status(200).json({
      success: true,
      message: 'Student statistics retrieved successfully.',
      data: {
        stats: result.rows[0],
      },
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  listStudents,
  getStudent,
  createStudent,
  updateStudent,
  deleteStudent,
  getStudentStats,
};
