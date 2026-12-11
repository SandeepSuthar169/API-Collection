
--  Todo Table
CREATE TABLE todos (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title                   TEXT NOT NULL,
    description             TEXT DEFAULT NULL,
    "is_Complete"           BOOLEAN DEFAULT FALSE,
    "created_At"            TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
)

-- Avatar Table
CREATE TABLE avatars (
    id                          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    image_url                   TEXT NOT NULL,
    image_name                  TEXT NOT NULL,
    categories                  TEXT NOT NULL,
    "created_At"                TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT valid_avatar_category CHECK (
        categories IN (
            'Clay',
            'Criters',
            'Planets',
            'Sprouts',
            'Thumbs'
        )
    )
)


    -- Announcement Banner Table 
CREATE TABLE announcement_banner (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title                   TEXT NOT NULL,
    subtitle                TEXT,
    price                   DECIMAL(10, 2),
    "event_Date"            TIMESTAMPTZ,
    links                   JSONB NOT NULL DEFAULT '[]'::jsonb,   -- [{ "label": "Buy now", "url": "https://..." }]
    "is_Active"             BOOLEAN NOT NULL DEFAULT TRUE,
    "starts_At"             TIMESTAMPTZ,
    "ends_At"               TIMESTAMPTZ,
    "created_at"            TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    "updated_at"            TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
)

-- URL Shortener Table 
CREATE TABLE urls (
    id UUID                 PRIMARY KEY DEFAULT gen_random_uuid(),
    original_url            TEXT NOT NULL,
    short_code              TEXT NOT NULL,
    "created_at"            TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP ,
    "expires_at"            TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
)


--  User Table 

CREATE EXTENSION IF NOT EXISTS "pgcrypto";
-- Enum types matching your constants
CREATE TYPE user_role AS ENUM ('ADMIN', 'USER');
CREATE TYPE login_type AS ENUM ('GOOGLE', 'GITHUB', 'EMAIL_PASSWORD');
  
CREATE TABLE users (
    id                        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    avatar_url                TEXT NOT NULL DEFAULT 'https://via.placeholder.com/200x200.png',
    avatar_local_path         TEXT NOT NULL DEFAULT '',

    username                  TEXT NOT NULL UNIQUE,
    email                     TEXT NOT NULL UNIQUE,
    role                      user_role NOT NULL DEFAULT 'USER',
    password                  TEXT NOT NULL,
    login_type                login_type NOT NULL DEFAULT 'EMAIL_PASSWORD',
    is_email_verified         BOOLEAN NOT NULL DEFAULT FALSE,
 
    refresh_token             TEXT,
    forgot_password_token     TEXT,
    forgot_password_expiry    TIMESTAMPTZ,
    email_verification_token  TEXT,
    email_verification_expiry TIMESTAMPTZ,
 
    "created_at"              TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP ,
    "updated_at"              TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
 

 -- Related tables initialized on user creation
CREATE TABLE ecom_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
);

CREATE TABLE carts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
);

CREATE TABLE social_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
);

