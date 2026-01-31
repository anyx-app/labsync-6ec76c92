-- Migration: Init LabSync Schema
-- Schema: proj_d0d61434
-- Timestamp: 20240523000000

SET search_path TO proj_d0d61434;

-- 1. Profiles Table (Extends auth.users)
CREATE TABLE profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT,
    avatar_url TEXT,
    role TEXT DEFAULT 'researcher', -- 'admin', 'researcher', 'lab_manager'
    department TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view all profiles" 
    ON profiles FOR SELECT 
    USING (auth.role() = 'authenticated');

CREATE POLICY "Users can update own profile" 
    ON profiles FOR UPDATE 
    USING (auth.uid() = id);

-- 2. Equipment Table
CREATE TABLE equipment (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    model TEXT,
    serial_number TEXT,
    location TEXT,
    status TEXT DEFAULT 'available', -- 'available', 'in_use', 'maintenance', 'broken'
    image_url TEXT,
    purchase_date DATE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE equipment ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Equipment is viewable by authenticated users" 
    ON equipment FOR SELECT 
    USING (auth.role() = 'authenticated');

CREATE POLICY "Admins can insert/update equipment" 
    ON equipment FOR ALL 
    USING (
        EXISTS (
            SELECT 1 FROM profiles 
            WHERE profiles.id = auth.uid() AND profiles.role IN ('admin', 'lab_manager')
        )
    );

-- 3. Bookings Table
CREATE TABLE bookings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    equipment_id UUID REFERENCES equipment(id) ON DELETE CASCADE,
    user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    start_time TIMESTAMPTZ NOT NULL,
    end_time TIMESTAMPTZ NOT NULL,
    purpose TEXT,
    status TEXT DEFAULT 'confirmed', -- 'confirmed', 'cancelled', 'completed'
    created_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT valid_time_range CHECK (end_time > start_time)
);

ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view all bookings" 
    ON bookings FOR SELECT 
    USING (auth.role() = 'authenticated');

CREATE POLICY "Users can create bookings" 
    ON bookings FOR INSERT 
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own bookings" 
    ON bookings FOR UPDATE 
    USING (auth.uid() = user_id);

-- 4. Maintenance Logs Table
CREATE TABLE maintenance_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    equipment_id UUID REFERENCES equipment(id) ON DELETE CASCADE,
    performer_id UUID REFERENCES profiles(id),
    description TEXT,
    cost NUMERIC,
    performed_at TIMESTAMPTZ DEFAULT NOW(),
    next_maintenance_due TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE maintenance_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Maintenance logs viewable by authenticated users" 
    ON maintenance_logs FOR SELECT 
    USING (auth.role() = 'authenticated');

CREATE POLICY "Maintenance staff can manage logs" 
    ON maintenance_logs FOR ALL 
    USING (
        EXISTS (
            SELECT 1 FROM profiles 
            WHERE profiles.id = auth.uid() AND profiles.role IN ('admin', 'lab_manager')
        )
    );

-- 5. Experiments Table
CREATE TABLE experiments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    status TEXT DEFAULT 'planning', -- 'planning', 'in_progress', 'completed', 'archived'
    start_date DATE,
    end_date DATE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE experiments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Experiments viewable by authenticated users" 
    ON experiments FOR SELECT 
    USING (auth.role() = 'authenticated');

CREATE POLICY "Owner can manage experiments" 
    ON experiments FOR ALL 
    USING (auth.uid() = owner_id);

-- 6. Protocols Table
CREATE TABLE protocols (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    experiment_id UUID REFERENCES experiments(id) ON DELETE CASCADE, -- Nullable for templates
    title TEXT NOT NULL,
    steps JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE protocols ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Protocols viewable by authenticated users" 
    ON protocols FOR SELECT 
    USING (auth.role() = 'authenticated');

CREATE POLICY "Protocol management tied to experiment ownership or admin" 
    ON protocols FOR ALL 
    USING (
        EXISTS (
            SELECT 1 FROM experiments 
            WHERE experiments.id = protocols.experiment_id AND experiments.owner_id = auth.uid()
        ) OR experiment_id IS NULL -- Allow creation of templates if logic permits, simplified for now
    );

-- 7. Data Logs Table
CREATE TABLE data_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    experiment_id UUID REFERENCES experiments(id) ON DELETE CASCADE,
    metric_name TEXT NOT NULL,
    value NUMERIC,
    unit TEXT,
    notes TEXT,
    recorded_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE data_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Data logs viewable by authenticated users" 
    ON data_logs FOR SELECT 
    USING (auth.role() = 'authenticated');

CREATE POLICY "Data logs editable by experiment owner" 
    ON data_logs FOR ALL 
    USING (
        EXISTS (
            SELECT 1 FROM experiments 
            WHERE experiments.id = data_logs.experiment_id AND experiments.owner_id = auth.uid()
        )
    );

-- 8. Notes Table
CREATE TABLE notes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    related_entity_type TEXT, -- 'equipment', 'experiment'
    related_entity_id UUID,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE notes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own notes" 
    ON notes FOR ALL 
    USING (auth.uid() = user_id);

-- Trigger to handle user creation
CREATE OR REPLACE FUNCTION public.handle_new_user() 
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO proj_d0d61434.profiles (id, full_name, role)
    VALUES (new.id, new.raw_user_meta_data->>'full_name', 'researcher');
    RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Safe trigger creation
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'on_auth_user_created') THEN
        CREATE TRIGGER on_auth_user_created
        AFTER INSERT ON auth.users
        FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();
    END IF;
END
$$;
