-- Create the database if it doesn't exist
-- Note: PostgreSQL doesn't support CREATE DATABASE IF NOT EXISTS
-- So we'll use a workaround with DO block

DO $$
BEGIN
    IF NOT EXISTS (SELECT FROM pg_database WHERE datname = 'Ankush Foods') THEN
        CREATE DATABASE "Ankush Foods";
    END IF;
END
$$;


