const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const { pool } = require('../config/database');

function createAccessToken(user) {
  return jwt.sign(
    {
      instituteId: user.institute_id,
    },
    process.env.JWT_SECRET,
    {
      algorithm: 'HS256',
      subject: user.id,
      expiresIn: process.env.JWT_EXPIRES_IN || '1d',
      issuer: 'insteva-api',
      audience: 'insteva-mobile',
    }
  );
}

function publicUser(user, roles, institute) {
  return {
    id: user.id,
    fullName: user.full_name,
    email: user.email,
    roles,
    institute: {
      id: institute.id,
      name: institute.name,
      slug: institute.slug,
    },
  };
}

async function register(req, res, next) {
  let client;
  let transactionStarted = false;

  try {
    client = await pool.connect();

    await client.query('BEGIN');
    transactionStarted = true;

    const {
      instituteName,
      instituteSlug,
      ownerName,
      email,
      password,
    } = req.body;

    const instituteResult = await client.query(
      `INSERT INTO institutes (name, slug, email)
       VALUES ($1, $2, $3)
       RETURNING id, name, slug`,
      [instituteName, instituteSlug, email]
    );

    const institute = instituteResult.rows[0];

    const passwordHash = await bcrypt.hash(password, 12);

    const userResult = await client.query(
      `INSERT INTO users
        (institute_id, full_name, email, password_hash)
       VALUES ($1, $2, $3, $4)
       RETURNING id, institute_id, full_name, email`,
      [
        institute.id,
        ownerName,
        email,
        passwordHash,
      ]
    );

    const user = userResult.rows[0];

    const roleResult = await client.query(
      `SELECT id FROM roles WHERE name = $1`,
      ['institute_owner']
    );

    if (roleResult.rowCount !== 1) {
      throw new Error('Institute owner role is not configured.');
    }

    await client.query(
      `INSERT INTO user_roles (user_id, role_id)
       VALUES ($1, $2)`,
      [user.id, roleResult.rows[0].id]
    );

    await client.query('COMMIT');
    transactionStarted = false;

    const token = createAccessToken(user);

    return res.status(201).json({
      success: true,
      message: 'Institute registered successfully.',
      data: {
        token,
        user: publicUser(user, ['institute_owner'], institute),
      },
    });
  } catch (error) {
    if (client && transactionStarted) {
      await client.query('ROLLBACK').catch(() => {});
    }

    if (error.code === '23505') {
      return res.status(409).json({
        success: false,
        message: 'This institute URL is already registered. Choose another.',
      });
    }

    return next(error);
  } finally {
    client?.release();
  }
}

async function login(req, res, next) {
  try {
    const { instituteSlug, email, password } = req.body;

    const result = await pool.query(
      `SELECT
         u.id,
         u.institute_id,
         u.full_name,
         u.email,
         u.password_hash,
         u.status AS user_status,
         i.id AS joined_institute_id,
         i.name AS institute_name,
         i.slug AS institute_slug,
         i.status AS institute_status
       FROM users u
       JOIN institutes i ON i.id = u.institute_id
       WHERE i.slug = $1
         AND LOWER(u.email) = LOWER($2)
       LIMIT 1`,
      [instituteSlug, email]
    );

    if (result.rowCount !== 1) {
      return res.status(401).json({
        success: false,
        message: 'Invalid institute, email or password.',
      });
    }

    const user = result.rows[0];

    const passwordMatches = await bcrypt.compare(
      password,
      user.password_hash
    );

    if (!passwordMatches) {
      return res.status(401).json({
        success: false,
        message: 'Invalid institute, email or password.',
      });
    }

    if (
      user.user_status !== 'active' ||
      user.institute_status !== 'active'
    ) {
      return res.status(403).json({
        success: false,
        message: 'This account is currently unavailable.',
      });
    }

    const rolesResult = await pool.query(
      `SELECT r.name
       FROM user_roles ur
       JOIN roles r ON r.id = ur.role_id
       WHERE ur.user_id = $1
       ORDER BY r.name`,
      [user.id]
    );

    const roles = rolesResult.rows.map((row) => row.name);

    await pool.query(
      `UPDATE users SET last_login_at = NOW() WHERE id = $1`,
      [user.id]
    );

    const token = createAccessToken(user);

    return res.status(200).json({
      success: true,
      message: 'Login successful.',
      data: {
        token,
        user: publicUser(
          user,
          roles,
          {
            id: user.joined_institute_id,
            name: user.institute_name,
            slug: user.institute_slug,
          }
        ),
      },
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  register,
  login,
};