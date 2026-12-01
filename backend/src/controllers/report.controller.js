const { pool } = require('../config/database');

async function getOverviewReport(req, res, next) {
  try {
    const { from, to } = req.validatedQuery;
    const instituteId = req.user.instituteId;

    const [
      studentResult,
      attendanceResult,
      feeResult,
      trendResult,
    ] = await Promise.all([
      // Student overview
      pool.query(
        `SELECT
          COUNT(*)::int AS "totalStudents",
          COUNT(*) FILTER (
            WHERE status = 'active'
          )::int AS "activeStudents",
          COUNT(*) FILTER (
            WHERE status = 'inactive'
          )::int AS "inactiveStudents"
         FROM students
         WHERE institute_id = $1`,
        [instituteId]
      ),

      // Attendance overview for selected period
      pool.query(
        `SELECT
          COUNT(*)::int AS "totalMarked",
          COUNT(*) FILTER (
            WHERE status = 'present'
          )::int AS present,
          COUNT(*) FILTER (
            WHERE status = 'absent'
          )::int AS absent,
          COUNT(*) FILTER (
            WHERE status = 'late'
          )::int AS late,
          COUNT(*) FILTER (
            WHERE status = 'leave'
          )::int AS leave,
          COALESCE(
            ROUND(
              (
                COUNT(*) FILTER (
                  WHERE status IN ('present', 'late')
                )::numeric
                / NULLIF(COUNT(*), 0)
              ) * 100,
              1
            ),
            0
          )::float8 AS "attendanceRate"
         FROM attendance_records
         WHERE institute_id = $1
           AND attendance_date BETWEEN $2::date AND $3::date`,
        [instituteId, from, to]
      ),

      // Fee overview and collection during selected period
      pool.query(
        `SELECT
          COALESCE(SUM(fi.amount), 0)::float8
            AS "totalAssigned",

          COALESCE(SUM(payment_totals.paid_all), 0)::float8
            AS "totalCollected",

          COALESCE(SUM(payment_totals.paid_range), 0)::float8
            AS "collectedInRange",

          COALESCE(
            SUM(
              GREATEST(
                fi.amount - payment_totals.paid_all,
                0
              )
            ),
            0
          )::float8 AS "outstandingAmount"

         FROM fee_items fi

         LEFT JOIN LATERAL (
           SELECT
             COALESCE(SUM(fp.amount), 0) AS paid_all,

             COALESCE(
               SUM(fp.amount) FILTER (
                 WHERE fp.payment_date BETWEEN $2::date AND $3::date
               ),
               0
             ) AS paid_range

           FROM fee_payments fp
           WHERE fp.fee_item_id = fi.id
             AND fp.institute_id = fi.institute_id
         ) payment_totals ON TRUE

         WHERE fi.institute_id = $1`,
        [instituteId, from, to]
      ),

      // Daily attendance and collection trends
      pool.query(
        `WITH days AS (
           SELECT generate_series(
             $2::date,
             $3::date,
             INTERVAL '1 day'
           )::date AS day
         ),

         attendance_daily AS (
           SELECT
             attendance_date,
             COUNT(*) FILTER (
               WHERE status = 'present'
             )::int AS present,
             COUNT(*) FILTER (
               WHERE status = 'absent'
             )::int AS absent,
             COUNT(*) FILTER (
               WHERE status = 'late'
             )::int AS late,
             COUNT(*) FILTER (
               WHERE status = 'leave'
             )::int AS leave

           FROM attendance_records
           WHERE institute_id = $1
             AND attendance_date BETWEEN $2::date AND $3::date
           GROUP BY attendance_date
         ),

         payments_daily AS (
           SELECT
             payment_date,
             SUM(amount)::float8 AS collected_amount

           FROM fee_payments
           WHERE institute_id = $1
             AND payment_date BETWEEN $2::date AND $3::date
           GROUP BY payment_date
         )

         SELECT
           days.day::text AS date,

           COALESCE(attendance_daily.present, 0)::int AS present,
           COALESCE(attendance_daily.absent, 0)::int AS absent,
           COALESCE(attendance_daily.late, 0)::int AS late,
           COALESCE(attendance_daily.leave, 0)::int AS leave,

           COALESCE(payments_daily.collected_amount, 0)::float8
             AS "collectedAmount"

         FROM days

         LEFT JOIN attendance_daily
           ON attendance_daily.attendance_date = days.day

         LEFT JOIN payments_daily
           ON payments_daily.payment_date = days.day

         ORDER BY days.day`,
        [instituteId, from, to]
      ),
    ]);

    return res.status(200).json({
      success: true,
      message: 'Institute report retrieved successfully.',
      data: {
        range: { from, to },
        students: studentResult.rows[0],
        attendance: attendanceResult.rows[0],
        fees: feeResult.rows[0],
        trends: trendResult.rows,
      },
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = { getOverviewReport };