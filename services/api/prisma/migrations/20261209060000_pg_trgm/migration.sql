-- S1-BE-06: trigram search for typo-tolerant product search.
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE INDEX IF NOT EXISTS products_name_en_trgm ON products USING GIN ("nameEn" gin_trgm_ops);
CREATE INDEX IF NOT EXISTS products_name_gu_trgm ON products USING GIN ("nameGu" gin_trgm_ops);
CREATE INDEX IF NOT EXISTS products_name_hi_trgm ON products USING GIN ("nameHi" gin_trgm_ops);
