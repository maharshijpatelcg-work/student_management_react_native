-- Insteva Fee Management

CREATE TABLE IF NOT EXISTS fee_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    institute_id UUID NOT NULL
        REFERENCES institutes(id) ON DELETE RESTRICT,

    student_id UUID NOT NULL,

    title VARCHAR(150) NOT NULL,

    amount NUMERIC(12,2) NOT NULL
        CHECK (amount > 0),

    due_date DATE NOT NULL,

    created_by UUID
        REFERENCES users(id) ON DELETE SET NULL,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT fee_item_student_institute_fk
        FOREIGN KEY (student_id, institute_id)
        REFERENCES students (id, institute_id)
        ON DELETE RESTRICT
);

CREATE UNIQUE INDEX IF NOT EXISTS fee_items_id_institute_unique
ON fee_items (id, institute_id);

CREATE INDEX IF NOT EXISTS fee_items_institute_due_idx
ON fee_items (institute_id, due_date);

CREATE INDEX IF NOT EXISTS fee_items_institute_student_idx
ON fee_items (institute_id, student_id);

CREATE TABLE IF NOT EXISTS fee_payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    institute_id UUID NOT NULL,

    fee_item_id UUID NOT NULL,

    amount NUMERIC(12,2) NOT NULL
        CHECK (amount > 0),

    payment_date DATE NOT NULL DEFAULT CURRENT_DATE,

    method VARCHAR(30) NOT NULL
        CHECK (
            method IN (
                'cash',
                'upi',
                'bank_transfer',
                'card',
                'other'
            )
        ),

    reference VARCHAR(100),

    received_by UUID
        REFERENCES users(id) ON DELETE SET NULL,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT payment_fee_institute_fk
        FOREIGN KEY (fee_item_id, institute_id)
        REFERENCES fee_items (id, institute_id)
        ON DELETE RESTRICT
);

CREATE INDEX IF NOT EXISTS fee_payments_item_idx
ON fee_payments (institute_id, fee_item_id);

CREATE INDEX IF NOT EXISTS fee_payments_date_idx
ON fee_payments (institute_id, payment_date DESC);

DROP TRIGGER IF EXISTS fee_items_updated_at_trigger
ON fee_items;

CREATE TRIGGER fee_items_updated_at_trigger
BEFORE UPDATE ON fee_items
FOR EACH ROW
EXECUTE FUNCTION insteva_set_updated_at();