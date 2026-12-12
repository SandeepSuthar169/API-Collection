
-- Todo Table ---------------------------------------------------------
CREATE TABLE todos (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title                   TEXT NOT NULL,
    description             TEXT DEFAULT NULL,
    "is_Complete"           BOOLEAN DEFAULT FALSE,
    "created_At"            TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
)

-- Avatar Table ---------------------------------------------------------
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


-- Announcement Banner Table ---------------------------------------------------------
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

-- URL Shortener Table ---------------------------------------------------------
CREATE TABLE urls (
    id UUID                 PRIMARY KEY DEFAULT gen_random_uuid(),
    original_url            TEXT NOT NULL,
    short_code              TEXT NOT NULL,
    "created_at"            TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP ,
    "expires_at"            TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
)


--  User Table ---------------------------------------------------------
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


-- E-commerce Product Table ---------------------------------------------------------

-- Enums
CREATE TYPE order_status AS ENUM (
    'PENDING',
    'PROCESSING',
    'SHIPPED',
    'DELIVERED',
    'CANCELLED'
);

CREATE TYPE payment_provider AS ENUM (
    'UNKNOWN',
    'STRIPE',
    'RAZORPAY'
);

-- Profile
CREATE TABLE profile (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    first_name      TEXT NOT NULL DEFAULT 'John',
    last_name       TEXT NOT NULL DEFAULT 'Doe',
    country_code    TEXT NOT NULL DEFAULT '',
    phone_number    TEXT NOT NULL DEFAULT '',
    owner_id        UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Category
CREATE TABLE category (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name            TEXT NOT NULL,
    owner_id        UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Product
CREATE TABLE product (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    category_id             UUID NOT NULL REFERENCES category(id) ON DELETE RESTRICT,
    description             TEXT NOT NULL,
    main_image_url          TEXT NOT NULL,
    main_image_local_path   TEXT NOT NULL DEFAULT '',
    name                    TEXT NOT NULL,
    owner_id                UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    price                   DECIMAL(10, 2) NOT NULL DEFAULT 0.00 CHECK (price >= 0),
    stock                   INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
    sub_image_url           TEXT NOT NULL DEFAULT '',
    sub_image_local_path    TEXT NOT NULL DEFAULT '',
    created_at              TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at              TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Coupon
CREATE TABLE coupon (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name                    TEXT NOT NULL,
    coupon_code             TEXT NOT NULL UNIQUE,
    type                    TEXT NOT NULL DEFAULT 'FLAT' CHECK (type IN ('FLAT', 'PERCENT')),
    discount_value          DECIMAL(10, 2) NOT NULL CHECK (discount_value >= 0),
    is_active               BOOLEAN NOT NULL DEFAULT TRUE,
    minimum_cart_value      NUMERIC(10, 2) NOT NULL DEFAULT 0 CHECK (minimum_cart_value >= 0),
    start_date              TIMESTAMPTZ,
    expiry_date             TIMESTAMPTZ,
    owner_id                UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    created_at              TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at              TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CHECK (coupon_code = UPPER(TRIM(coupon_code))),
    CHECK (expiry_date IS NULL OR start_date IS NULL OR expiry_date >= start_date)
);

-- Order
CREATE TABLE orders (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_price             DECIMAL(10, 2) NOT NULL CHECK (order_price >= 0),
    discounted_order_price  DECIMAL(10, 2) NOT NULL CHECK (discounted_order_price >= 0),
    coupon_id               UUID REFERENCES coupon(id) ON DELETE RESTRICT,
    customer_id             UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    items                   JSONB NOT NULL DEFAULT '[]'::jsonb,
    address                 JSONB NOT NULL,
    status                  order_status NOT NULL DEFAULT 'PENDING',
    payment_provider        payment_provider NOT NULL DEFAULT 'UNKNOWN',
    payment_id              TEXT,
    is_payment_done         BOOLEAN NOT NULL DEFAULT FALSE,
    created_at              TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at              TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CHECK (jsonb_typeof(items) = 'array'),
    CHECK (jsonb_typeof(address) = 'object')
);

-- Cart
CREATE TABLE carts (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_id        UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    items           JSONB NOT NULL DEFAULT '[]'::jsonb,
    coupon_id       UUID REFERENCES coupon(id) ON DELETE RESTRICT,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CHECK (jsonb_typeof(items) = 'array')
);

-- Address
CREATE TABLE addresses (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_id        UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    address_line1   TEXT NOT NULL,
    address_line2   TEXT,
    city            TEXT NOT NULL,
    country         TEXT NOT NULL,
    state           TEXT NOT NULL,
    postal_code     TEXT NOT NULL,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);