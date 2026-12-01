const { pool } = require('../config/database');

async function getAttendanceForDate(req, res, next) {
  try {
    const { date } = req.validatedQuery;

    const result = await pool.query(
      `SELECT
        s.id AS "studentId",
        s.full_name AS "fullName",
        s.admission_number AS "admissionNumber",
        s.course,
        ar.id AS "attendanceId",
        ar.status AS "attendanceStatus",
        ar.remarks,
        ar.updated_at AS "updatedAt"
       FROM students s
       LEFT JOIN attendance_records ar
         ON ar.student_id = s.id
         AND ar.institute_id = s.institute_id
         AND ar.attendance_date = $2
       WHERE s.institute_id = $1
         AND s.status = 'active'
       ORDER BY s.full_name ASC`,
      [req.user.instituteId, date]
    );

    const students = result.rows;

    const summary = {
      totalStudents: students.length,
      present: 0,
      absent: 0,
      late: 0,
      leave: 0,
      unmarked: 0,
    };

    for (const student of students) {
      if (!student.attendanceStatus) {
        summary.unmarked += 1;
      } else {
        summary[student.attendanceStatus] += 1;
      }
    }

    return res.status(200).json({
      success: true,
      message: 'Daily attendance retrieved successfully.',
      data: {
        date,
        students,
        summary,
      },
    });
  } catch (error) {
    return next(error);
  }
}

async function markAttendance(req, res, next) {
  const client = await pool.connect();
  let transactionStarted = false;

  try {
    const { date, records } = req.body;

    await client.query('BEGIN');
    transactionStarted = true;

    const studentIds = records.map((record) => record.studentId);

    const eligibleStudents = await client.query(
      `SELECT id
       FROM students
       WHERE institute_id = $1
         AND status = 'active'
         AND id = ANY($2::uuid[])`,
      [req.user.instituteId, studentIds]
    );

    if (eligibleStudents.rowCount !== records.length) {
      await client.query('ROLLBACK');
      transactionStarted = false;

      return res.status(400).json({
        success: false,
        message:
          'One or more students are invalid, inactive, or do not belong to this institute.',
      });
    }

    for (const record of records) {
      await client.query(
        `INSERT INTO attendance_records (
          institute_id,
          student_id,
          attendance_date,
          status,
          remarks,
          marked_by
        )
        VALUES ($1, $2, $3, $4, $5, $6)
        ON CONFLICT (
          institute_id,
          student_id,
          attendance_date
        )
        DO UPDATE SET
          status = EXCLUDED.status,
          remarks = EXCLUDED.remarks,
          marked_by = EXCLUDED.marked_by`,
        [
          req.user.instituteId,
          record.studentId,
          date,
          record.status,
          record.remarks || null,
          req.user.id,
        ]
      );
    }

    await client.query('COMMIT');
    transactionStarted = false;

    return res.status(200).json({
      success: true,
      message: 'Attendance saved successfully.',
      data: {
        date,
        savedCount: records.length,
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
  getAttendanceForDate,
  markAttendance,
};
