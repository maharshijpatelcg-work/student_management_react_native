-- INSTЕVA: Initial multi-institute database schema

CREATE TABLE IF NOT EXISTS institutes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(180) NOT NULL,
    slug VARCHAR(100) NOT NULL UNIQUE,
    email VARCHAR(254),
    phone VARCHAR(30),
    timezone VARCHAR(64) NOT NULL DEFAULT 'Asia/Kolkata',
    status VARCHAR(20) NOT NULL DEFAULT 'active'
        CHECK (status IN ('active', 'suspended')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT institutes_slug_format
        CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$')
);

CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    institute_id UUID NOT NULL
        REFERENCES institutes(id) ON DELETE RESTRICT,
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(254) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'active'
        CHECK (status IN ('active', 'inactive', 'locked')),
    email_verified_at TIMESTAMPTZ,
    last_login_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS users_institute_email_unique
    ON users (institute_id, LOWER(email));

CREATE INDEX IF NOT EXISTS users_institute_status_idx
    ON users (institute_id, status);

CREATE TABLE IF NOT EXISTS roles (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE,
    description VARCHAR(180),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS user_roles (
    user_id UUID NOT NULL
        REFERENCES users(id) ON DELETE CASCADE,
    role_id BIGINT NOT NULL
        REFERENCES roles(id) ON DELETE RESTRICT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (user_id, role_id)
);

CREATE TABLE IF NOT EXISTS students (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    institute_id UUID NOT NULL
        REFERENCES institutes(id) ON DELETE RESTRICT,
    admission_number VARCHAR(50),
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(254),
    phone VARCHAR(25),
    course VARCHAR(120) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'active'
        CHECK (status IN ('active', 'inactive')),
    admission_date DATE,
    created_by UUID
        REFERENCES users(id) ON DELETE SET NULL,
    updated_by UUID
        REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS students_admission_unique
    ON students (institute_id, admission_number)
    WHERE admission_number IS NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS students_email_unique
    ON students (institute_id, LOWER(email))
    WHERE email IS NOT NULL AND email <> '';

CREATE INDEX IF NOT EXISTS students_institute_status_idx
    ON students (institute_id, status);

CREATE INDEX IF NOT EXISTS students_institute_name_idx
    ON students (institute_id, full_name);

CREATE INDEX IF NOT EXISTS students_institute_created_idx
    ON students (institute_id, created_at DESC);

-- Keep updated_at accurate when records change.
CREATE OR REPLACE FUNCTION insteva_set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS institutes_updated_at_trigger ON institutes;
CREATE TRIGGER institutes_updated_at_trigger
    BEFORE UPDATE ON institutes
    FOR EACH ROW EXECUTE FUNCTION insteva_set_updated_at();

DROP TRIGGER IF EXISTS users_updated_at_trigger ON users;
CREATE TRIGGER users_updated_at_trigger
    BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION insteva_set_updated_at();

DROP TRIGGER IF EXISTS students_updated_at_trigger ON students;
CREATE TRIGGER students_updated_at_trigger
    BEFORE UPDATE ON students
    FOR EACH ROW EXECUTE FUNCTION insteva_set_updated_at();

-- Seed the supported application roles.
INSERT INTO roles (name, description)
VALUES
    ('institute_owner', 'Owner of an educational institute'),
    ('institute_admin', 'Manages institute operations'),
    ('teacher', 'Manages classes and academic records'),
    ('student', 'Accesses personal academic information'),
    ('parent', 'Monitors student progress')
ON CONFLICT (name) DO UPDATE
SET description = EXCLUDED.description;