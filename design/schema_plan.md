# Schema Plan - LabSync

## Overview
LabSync requires a robust schema to handle equipment management, scheduling, experiment tracking, and data collection. The schema relies on Supabase Auth for user identity.

## Tables

### 1. `profiles`
- **Description**: Extends the default Supabase `auth.users` table with application-specific user data.
- **Columns**:
  - `id` (uuid, PK, FK -> auth.users.id)
  - `full_name` (text)
  - `avatar_url` (text)
  - `role` (text) - e.g., 'admin', 'researcher', 'lab_manager'
  - `department` (text)
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

### 2. `equipment`
- **Description**: Inventory of all laboratory equipment available for booking and tracking.
- **Columns**:
  - `id` (uuid, PK)
  - `name` (text)
  - `model` (text)
  - `serial_number` (text)
  - `location` (text)
  - `status` (text) - e.g., 'available', 'in_use', 'maintenance', 'broken'
  - `image_url` (text)
  - `purchase_date` (date)
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

### 3. `bookings`
- **Description**: Reservations for specific equipment by users.
- **Columns**:
  - `id` (uuid, PK)
  - `equipment_id` (uuid, FK -> equipment.id)
  - `user_id` (uuid, FK -> profiles.id)
  - `start_time` (timestamptz)
  - `end_time` (timestamptz)
  - `purpose` (text)
  - `status` (text) - e.g., 'confirmed', 'cancelled', 'completed'
  - `created_at` (timestamptz)

### 4. `maintenance_logs`
- **Description**: History of maintenance performed on equipment.
- **Columns**:
  - `id` (uuid, PK)
  - `equipment_id` (uuid, FK -> equipment.id)
  - `performer_id` (uuid, FK -> profiles.id)
  - `description` (text)
  - `cost` (numeric)
  - `performed_at` (timestamptz)
  - `next_maintenance_due` (timestamptz)
  - `created_at` (timestamptz)

### 5. `experiments`
- **Description**: Main container for research projects or specific experimental runs.
- **Columns**:
  - `id` (uuid, PK)
  - `owner_id` (uuid, FK -> profiles.id)
  - `title` (text)
  - `description` (text)
  - `status` (text) - e.g., 'planning', 'in_progress', 'completed', 'archived'
  - `start_date` (date)
  - `end_date` (date)
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

### 6. `protocols`
- **Description**: Standard operating procedures or protocols linked to experiments.
- **Columns**:
  - `id` (uuid, PK)
  - `experiment_id` (uuid, FK -> experiments.id) - Optional, can be templates if null
  - `title` (text)
  - `steps` (jsonb) - Structured steps of the protocol
  - `created_at` (timestamptz)

### 7. `data_logs`
- **Description**: Raw data points collected during experiments.
- **Columns**:
  - `id` (uuid, PK)
  - `experiment_id` (uuid, FK -> experiments.id)
  - `metric_name` (text)
  - `value` (numeric)
  - `unit` (text)
  - `notes` (text)
  - `recorded_at` (timestamptz)

### 8. `notes`
- **Description**: General observations or specific notes attached to other entities.
- **Columns**:
  - `id` (uuid, PK)
  - `user_id` (uuid, FK -> profiles.id)
  - `content` (text)
  - `related_entity_type` (text) - e.g., 'equipment', 'experiment'
  - `related_entity_id` (uuid)
  - `created_at` (timestamptz)

## Security Policies (RLS)
- **profiles**: Users can read all, update own.
- **equipment**: Public read, admin write.
- **bookings**: Users read own + overlapping checks. Admin read all.
- **experiments**: Owner full access, collaborators read/write (future: `experiment_collaborators` table).
