ALTER TABLE public.building_images ALTER COLUMN public_url DROP NOT NULL;
COMMENT ON COLUMN public.building_images.public_url IS 'DEPRECATED: bucket is private, use signed URLs from storage_path';