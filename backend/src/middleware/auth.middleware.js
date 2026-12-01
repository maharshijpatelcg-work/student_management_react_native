const jwt = require('jsonwebtoken');
const { pool } = require('../config/database');

async function authenticateToken(req, res, next) {
  const authorization = req.get('authorization') || '';

  const match = authorization.match(/^Bearer\s+(.+)$/i);

  if (!match) {
    return res.status(401).json({
      success: false,
      message: 'Authentication token required.',
    });
  }

  let payload;

  try {
    payload = jwt.verify(
      match[1],
      process.env.JWT_SECRET,
      {
        algorithms: ['HS256'],
        issuer: 'insteva-api',
        audience: 'insteva-mobile',
      }
    );
  } catch (error) {
    return res.status(401).json({
      success: false,
      message:
        error.name === 'TokenExpiredError'
          ? 'Authentication token expired.'
          : 'Invalid authentication token.',
    });
  }

  if (
    typeof payload.sub !== 'string' ||
    typeof payload.instituteId !== 'string'
  ) {
    return res.status(401).json({
      success: false,
      message: 'Invalid authentication token.',
    });
  }

  try {
    const result = await pool.query(
      `SELECT
         u.id,
         u.institute_id,
         u.full_name,
         u.email,
         u.status AS user_status,
         i.name AS institute_name,
         i.slug AS institute_slug,
         i.status AS institute_status,
         COALESCE(
           array_agg(DISTINCT r.name)
             FILTER (WHERE r.name IS NOT NULL),
           ARRAY[]::VARCHAR[]
         ) AS roles
       FROM users u
       JOIN institutes i ON i.id = u.institute_id
       LEFT JOIN user_roles ur ON ur.user_id = u.id
       LEFT JOIN roles r ON r.id = ur.role_id
       WHERE u.id = $1
         AND u.institute_id = $2
       GROUP BY u.id, i.id`,
      [payload.sub, payload.instituteId]
    );

    if (result.rowCount !== 1) {
      return res.status(401).json({
        success: false,
        message: 'Account not found.',
      });
    }

    const user = result.rows[0];

    if (
      user.user_status !== 'active' ||
      user.institute_status !== 'active'
    ) {
      return res.status(403).json({
        success: false,
        message: 'Account or institute is inactive.',
      });
    }

    req.user = {
      id: user.id,
      instituteId: user.institute_id,
      fullName: user.full_name,
      email: user.email,
      roles: user.roles,
      institute: {
        id: user.institute_id,
        name: user.institute_name,
        slug: user.institute_slug,
      },
    };

    return next();
  } catch (error) {
    return next(error);
  }
}

module.exports = { authenticateToken };