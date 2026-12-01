-- Insteva: Attendance management

-- Composite unique key ensures attendance records reference
-- a student belonging to the same institute.
CREATE UNIQUE INDEX IF NOT EXISTS students_id_institute_unique
ON students (id, institute_id);

CREATE TABLE IF NOT EXISTS attendance_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    institute_id UUID NOT NULL
        REFERENCES institutes(id) ON DELETE RESTRICT,

    student_id UUID NOT NULL,

    attendance_date DATE NOT NULL,

    status VARCHAR(20) NOT NULL
        CHECK (status IN ('present', 'absent', 'late', 'leave')),

    remarks VARCHAR(500),

    marked_by UUID
        REFERENCES users(id) ON DELETE SET NULL,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT attendance_student_institute_fk
        FOREIGN KEY (student_id, institute_id)
        REFERENCES students (id, institute_id)
        ON DELETE RESTRICT,

    CONSTRAINT attendance_one_record_per_day
        UNIQUE (institute_id, student_id, attendance_date)
);

CREATE INDEX IF NOT EXISTS attendance_institute_date_idx
ON attendance_records (institute_id, attendance_date DESC);

CREATE INDEX IF NOT EXISTS attendance_institute_student_date_idx
ON attendance_records (institute_id, student_id, attendance_date DESC);

CREATE INDEX IF NOT EXISTS attendance_institute_status_date_idx
ON attendance_records (institute_id, status, attendance_date);

DROP TRIGGER IF EXISTS attendance_updated_at_trigger
ON attendance_records;

CREATE TRIGGER attendance_updated_at_trigger
BEFORE UPDATE ON attendance_records
FOR EACH ROW
EXECUTE FUNCTION insteva_set_updated_at();
