CREATE TYPE public.app_role AS ENUM ('admin', 'contributor');

CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Signed-in users read profiles" ON public.profiles FOR SELECT TO authenticated USING (true);
CREATE POLICY "Users insert own profile" ON public.profiles FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);
CREATE POLICY "Users update own profile" ON public.profiles FOR UPDATE TO authenticated USING (auth.uid() = id);

CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  UNIQUE (user_id, role)
);
CREATE INDEX user_roles_user_id_idx ON public.user_roles(user_id);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users read own roles" ON public.user_roles FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, display_name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'display_name', NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)));
  INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'contributor');
  RETURN NEW;
END;
$$;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

CREATE TABLE public.buildings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name_ar text NOT NULL,
  name_en text NOT NULL,
  area text NOT NULL DEFAULT 'Al-Hofuf',
  history_ar text,
  history_en text,
  materials_ar text,
  materials_en text,
  lat double precision NOT NULL,
  lng double precision NOT NULL,
  cover_image_url text,
  status text NOT NULL DEFAULT 'unknown' CHECK (status IN ('unknown','low','moderate','high')),
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX buildings_status_idx ON public.buildings(status);
GRANT SELECT ON public.buildings TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.buildings TO authenticated;
GRANT ALL ON public.buildings TO service_role;
ALTER TABLE public.buildings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone reads buildings" ON public.buildings FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Contributors add buildings" ON public.buildings FOR INSERT TO authenticated WITH CHECK (auth.uid() = created_by);
CREATE POLICY "Contributors update buildings" ON public.buildings FOR UPDATE TO authenticated USING (public.has_role(auth.uid(),'contributor') OR public.has_role(auth.uid(),'admin'));
CREATE POLICY "Owner or admin deletes buildings" ON public.buildings FOR DELETE TO authenticated USING (auth.uid() = created_by OR public.has_role(auth.uid(),'admin'));

CREATE TABLE public.building_images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  building_id uuid NOT NULL REFERENCES public.buildings(id) ON DELETE CASCADE,
  storage_path text NOT NULL,
  public_url text NOT NULL,
  wall_label text,
  taken_at date NOT NULL DEFAULT current_date,
  uploaded_by uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX building_images_building_idx ON public.building_images(building_id, taken_at);
GRANT SELECT ON public.building_images TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.building_images TO authenticated;
GRANT ALL ON public.building_images TO service_role;
ALTER TABLE public.building_images ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone reads images" ON public.building_images FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Users add images" ON public.building_images FOR INSERT TO authenticated WITH CHECK (auth.uid() = uploaded_by);
CREATE POLICY "Owner or admin deletes images" ON public.building_images FOR DELETE TO authenticated USING (auth.uid() = uploaded_by OR public.has_role(auth.uid(),'admin'));

CREATE TABLE public.assessments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  building_id uuid NOT NULL REFERENCES public.buildings(id) ON DELETE CASCADE,
  image_id uuid REFERENCES public.building_images(id) ON DELETE SET NULL,
  severity text NOT NULL CHECK (severity IN ('low','moderate','high')),
  summary text NOT NULL,
  observations jsonb NOT NULL DEFAULT '[]'::jsonb,
  possible_causes jsonb NOT NULL DEFAULT '[]'::jsonb,
  recommendations jsonb NOT NULL DEFAULT '[]'::jsonb,
  limitations text,
  language text NOT NULL DEFAULT 'ar',
  model text NOT NULL,
  humidity numeric,
  temperature numeric,
  created_by uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX assessments_building_idx ON public.assessments(building_id, created_at DESC);
CREATE INDEX assessments_image_idx ON public.assessments(image_id);
GRANT SELECT ON public.assessments TO anon;
GRANT SELECT, INSERT, DELETE ON public.assessments TO authenticated;
GRANT ALL ON public.assessments TO service_role;
ALTER TABLE public.assessments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone reads assessments" ON public.assessments FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Users add assessments" ON public.assessments FOR INSERT TO authenticated WITH CHECK (auth.uid() = created_by);
CREATE POLICY "Owner or admin deletes assessments" ON public.assessments FOR DELETE TO authenticated USING (auth.uid() = created_by OR public.has_role(auth.uid(),'admin'));

CREATE TABLE public.comparisons (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  building_id uuid NOT NULL REFERENCES public.buildings(id) ON DELETE CASCADE,
  before_image_id uuid NOT NULL REFERENCES public.building_images(id) ON DELETE CASCADE,
  after_image_id uuid NOT NULL REFERENCES public.building_images(id) ON DELETE CASCADE,
  trend text NOT NULL CHECK (trend IN ('increased','decreased','similar','inconclusive')),
  description text NOT NULL,
  changes jsonb NOT NULL DEFAULT '[]'::jsonb,
  language text NOT NULL DEFAULT 'ar',
  model text NOT NULL,
  created_by uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX comparisons_building_idx ON public.comparisons(building_id, created_at DESC);
CREATE INDEX comparisons_before_idx ON public.comparisons(before_image_id);
CREATE INDEX comparisons_after_idx ON public.comparisons(after_image_id);
GRANT SELECT ON public.comparisons TO anon;
GRANT SELECT, INSERT, DELETE ON public.comparisons TO authenticated;
GRANT ALL ON public.comparisons TO service_role;
ALTER TABLE public.comparisons ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone reads comparisons" ON public.comparisons FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Users add comparisons" ON public.comparisons FOR INSERT TO authenticated WITH CHECK (auth.uid() = created_by);
CREATE POLICY "Owner or admin deletes comparisons" ON public.comparisons FOR DELETE TO authenticated USING (auth.uid() = created_by OR public.has_role(auth.uid(),'admin'));

CREATE TABLE public.weather_snapshots (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  building_id uuid NOT NULL REFERENCES public.buildings(id) ON DELETE CASCADE,
  humidity numeric,
  temperature numeric,
  precipitation numeric,
  captured_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid NOT NULL
);
CREATE INDEX weather_snapshots_building_idx ON public.weather_snapshots(building_id, captured_at DESC);
GRANT SELECT ON public.weather_snapshots TO anon;
GRANT SELECT, INSERT ON public.weather_snapshots TO authenticated;
GRANT ALL ON public.weather_snapshots TO service_role;
ALTER TABLE public.weather_snapshots ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone reads weather snapshots" ON public.weather_snapshots FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Users add weather snapshots" ON public.weather_snapshots FOR INSERT TO authenticated WITH CHECK (auth.uid() = created_by);

CREATE TABLE public.alerts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  building_id uuid NOT NULL REFERENCES public.buildings(id) ON DELETE CASCADE,
  kind text NOT NULL CHECK (kind IN ('assessment','comparison')),
  severity text NOT NULL CHECK (severity IN ('low','moderate','high')),
  message text NOT NULL,
  source_id uuid,
  resolved boolean NOT NULL DEFAULT false,
  created_by uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX alerts_building_idx ON public.alerts(building_id, created_at DESC);
GRANT SELECT ON public.alerts TO anon;
GRANT SELECT, INSERT, UPDATE ON public.alerts TO authenticated;
GRANT ALL ON public.alerts TO service_role;
ALTER TABLE public.alerts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone reads alerts" ON public.alerts FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Users add alerts" ON public.alerts FOR INSERT TO authenticated WITH CHECK (auth.uid() = created_by);
CREATE POLICY "Contributors resolve alerts" ON public.alerts FOR UPDATE TO authenticated USING (public.has_role(auth.uid(),'contributor') OR public.has_role(auth.uid(),'admin'));

CREATE TABLE public.saved_buildings (
  user_id uuid NOT NULL,
  building_id uuid NOT NULL REFERENCES public.buildings(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, building_id)
);
CREATE INDEX saved_buildings_building_idx ON public.saved_buildings(building_id);
GRANT SELECT, INSERT, DELETE ON public.saved_buildings TO authenticated;
GRANT ALL ON public.saved_buildings TO service_role;
ALTER TABLE public.saved_buildings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users read own saved" ON public.saved_buildings FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users save" ON public.saved_buildings FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users unsave" ON public.saved_buildings FOR DELETE TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "Public read heritage images" ON storage.objects FOR SELECT TO anon, authenticated USING (bucket_id = 'heritage-images');
CREATE POLICY "Users upload own heritage images" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'heritage-images' AND (storage.foldername(name))[1] = auth.uid()::text);
CREATE POLICY "Users delete own heritage images" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'heritage-images' AND (storage.foldername(name))[1] = auth.uid()::text);

INSERT INTO public.buildings (name_ar, name_en, area, history_ar, history_en, materials_ar, materials_en, lat, lng) VALUES
('قصر إبراهيم', 'Ibrahim Palace', 'Al-Hofuf',
 'قلعة تاريخية في حي الكوت بالهفوف تعود إلى الحقبة العثمانية في القرن السادس عشر الميلادي، وتضم مسجد القبة.',
 'A historic fortress in the Al-Kout district of Al-Hofuf dating to the Ottoman period in the 16th century, home to the Al-Qubba Mosque.',
 'الطين والحجر الجيري والجص وجذوع النخيل', 'Mud, limestone, gypsum plaster and palm trunks',
 25.3794, 49.5869),
('سوق القيصرية', 'Al-Qaisariyah Souq', 'Al-Hofuf',
 'من أقدم الأسواق الشعبية في المملكة، أُنشئ في القرن التاسع عشر الميلادي، وأعيد بناؤه بعد حريق عام 2001م.',
 'One of the oldest traditional markets in the Kingdom, established in the 19th century and rebuilt after a fire in 2001.',
 'الطين والجص والخشب', 'Mud, gypsum plaster and timber',
 25.3784, 49.5853),
('مسجد جواثا', 'Jawatha Mosque', 'Al-Kilabiyah',
 'يُعد من أقدم المساجد في شرق الجزيرة العربية، ويرتبط بقبيلة عبد القيس في صدر الإسلام، وتشير المصادر إلى أنه شهد ثاني صلاة جمعة في الإسلام.',
 'Regarded as one of the oldest mosques in eastern Arabia, associated with the Abd al-Qays tribe in early Islam; sources record it as the site of the second Friday prayer in Islam.',
 'الطين والحجر (المبنى الحالي مُرمَّم)', 'Mud and stone (the current structure has been restored)',
 25.4990, 49.6949),
('قصر صاهود', 'Sahood Fort', 'Al-Mubarraz',
 'حصن تاريخي في مدينة المبرز يعود إلى أواخر القرن الثامن عشر الميلادي، وسُمّي نسبةً إلى مدفع عُرف باسم صاهود.',
 'A historic fort in Al-Mubarraz dating to the late 18th century, named after a cannon known as Sahood.',
 'الطين والحجر والجص', 'Mud, stone and gypsum plaster',
 25.4108, 49.5784);