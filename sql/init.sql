
--  Todo Table
CREATE TABLE todos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    description TEXT DEFAULT NULL,
    "is_Complete" BOOLEAN DEFAULT FALSE,
    "created_At" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
)

-- Avatar Table
CREATE TABLE avatars (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    image_url TEXT NOT NULL,
    image_name TEXT NOT NULL,
    categories TEXT NOT NULL,
    "created_At" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,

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
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    subtitle TEXT,
    price DECIMAL(10, 2),
    "event_Date" TIMESTAMPTZ,
    links JSONB NOT NULL DEFAULT '[]'::jsonb,   -- [{ "label": "Buy now", "url": "https://..." }]
    "is_Active" BOOLEAN NOT NULL DEFAULT TRUE,
    "starts_At" TIMESTAMPTZ,
    "ends_At" TIMESTAMPTZ,
    "created_at" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
)

-- URL Shortener Table 
CREATE TABLE urls (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    original_url TEXT NOT NULL,
    short_code TEXT NOT NULL,
    "created_at" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    "expires_at"  TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NULL
)