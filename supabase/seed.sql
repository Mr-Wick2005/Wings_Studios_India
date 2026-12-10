-- ============================================================================
-- WINGS STUDIOS INDIA — SEED DATA (supabase/seed.sql)
-- Mirrors src/lib/content/seed.ts identically and idempotently.
-- Safe to run multiple times in the Supabase SQL Editor.
-- ============================================================================

begin;

-- ----------------------------------------------------------------------------
-- 1. SITE SETTINGS (Singleton row id = 1)
-- ----------------------------------------------------------------------------
insert into public.site_settings (
  id,
  studio_name,
  short_name,
  tagline,
  logo_url,
  logo_alt,
  brand_card_url,
  brand_card_alt,
  og_image_url,
  og_image_alt,
  favicon_url,
  email,
  phone,
  phone_href,
  whatsapp_url,
  address_lines,
  city,
  google_maps_url,
  availability_badge,
  socials,
  copyright_text,
  seo_title,
  seo_description
)
values (
  1,
  'Wings Studios India',
  'Wings Studios',
  'A Fully Integrated Film & Digital Production House',
  '/assets/logowings.png',
  'Wings Studios India emblem',
  '/assets/logowings.jpg',
  'Wings Studios India brand card',
  '/assets/logowings.jpg',
  'Wings Studios India — Film & Digital Production House, Mumbai',
  '/assets/favicon.ico',
  'info@wingsstudiosindia.net',
  '+91 99678 92939',
  '+9199678929399',
  '',
  array[
    '201, 2nd Floor, ACME Plaza No. 2',
    'Opp. Sangam Cinema, Andheri Kurla Road',
    'Andheri East, Mumbai, Maharashtra'
  ],
  'Mumbai, India',
  'https://www.google.com/maps/search/?api=1&query=ACME+Plaza+Andheri+Kurla+Road+Andheri+East+Mumbai',
  'Booking Commercials, Series & VFX Slates — Mumbai',
  '{}'::jsonb,
  '© 2026 Wings Studios India. All rights reserved.',
  'Wings Studios India — Film & Digital Production House, Mumbai',
  'Mumbai-based film and digital production company delivering narrative series, brand commercials, VFX compositing, and AI-assisted previsualization.'
)
on conflict (id) do update set
  studio_name = excluded.studio_name,
  short_name = excluded.short_name,
  tagline = excluded.tagline,
  logo_url = excluded.logo_url,
  logo_alt = excluded.logo_alt,
  brand_card_url = excluded.brand_card_url,
  brand_card_alt = excluded.brand_card_alt,
  og_image_url = excluded.og_image_url,
  og_image_alt = excluded.og_image_alt,
  favicon_url = excluded.favicon_url,
  email = excluded.email,
  phone = excluded.phone,
  phone_href = excluded.phone_href,
  whatsapp_url = excluded.whatsapp_url,
  address_lines = excluded.address_lines,
  city = excluded.city,
  google_maps_url = excluded.google_maps_url,
  availability_badge = excluded.availability_badge,
  socials = excluded.socials,
  copyright_text = excluded.copyright_text,
  seo_title = excluded.seo_title,
  seo_description = excluded.seo_description;

-- ----------------------------------------------------------------------------
-- 2. SITE CONTENT (Key/Value Page Copy + Structured Studio Stats & Pillars)
-- ----------------------------------------------------------------------------
insert into public.site_content (key, value)
values
  ('home.hero.eyebrow', to_jsonb('Mumbai · Film & Digital Production House'::text)),
  ('home.hero.headline', to_jsonb('Cinematic Storytelling Built for Modern Screens.'::text)),
  ('home.hero.subcopy', to_jsonb('Wings Studios India delivers end-to-end series, commercial films, VFX compositing, and AI-assisted previsualization—from first script breakdown in Mumbai to final master delivery.'::text)),
  ('home.hero.primaryCta', to_jsonb('Watch Studio Showreel'::text)),
  ('home.hero.secondaryCta', to_jsonb('Explore Selected Work'::text)),

  ('home.positioning.eyebrow', to_jsonb('Who We Are'::text)),
  ('home.positioning.statement', to_jsonb('A fully integrated Mumbai film studio uniting live-action cinematography, disciplined post-production, and AI-accelerated visual planning so brands and creators visualize faster and produce smarter.'::text)),

  ('home.showreel.eyebrow', to_jsonb('Director''s Cut'::text)),
  ('home.showreel.headline', to_jsonb('Selected Frames & Motion Reel'::text)),
  ('home.showreel.subcopy', to_jsonb('Highlights across narrative series, tabletop commercials, VFX worldbuilding, and brand storytelling.'::text)),

  ('home.work.eyebrow', to_jsonb('Selected Work'::text)),
  ('home.work.headline', to_jsonb('Productions Crafted End-to-End'::text)),
  ('home.work.subcopy', to_jsonb('Explore commercial campaigns and narrative series produced out of our Andheri East, Mumbai studio.'::text)),

  ('home.services.eyebrow', to_jsonb('Capabilities'::text)),
  ('home.services.headline', to_jsonb('Four Integrated Production Units'::text)),
  ('home.services.subcopy', to_jsonb('Hire Wings Studios India for full turnkey execution from script to master, or engage a specialized unit.'::text)),

  ('home.process.eyebrow', to_jsonb('How We Roll'::text)),
  ('home.process.headline', to_jsonb('Five Disciplined Production Gates'::text)),
  ('home.process.subcopy', to_jsonb('Clear sign-offs at every milestone keep creative ambition aligned with schedule and budget.'::text)),

  ('home.studio.eyebrow', to_jsonb('Inside Wings Studios'::text)),
  ('home.studio.headline', to_jsonb('Tradition on Set. Precision in the Suite.'::text)),
  ('home.studio.body', to_jsonb('Founded in Mumbai and led by Gali Muralidhar''s 15+ years of film industry experience, our team brings together directors, cinematographers, VFX artists, and editors under one roof.'::text)),

  ('cta.eyebrow', to_jsonb('Start a Conversation'::text)),
  ('cta.headline', to_jsonb('Have a Script, Treatment, or Campaign Brief?'::text)),
  ('cta.subcopy', to_jsonb('Share your timeline and deliverables—our Mumbai production desk responds within one business day.'::text)),
  ('cta.buttonLabel', to_jsonb('Send a Production Brief'::text)),

  ('work.eyebrow', to_jsonb('Portfolio Archive'::text)),
  ('work.headline', to_jsonb('Selected Films, Series & Commercials'::text)),
  ('work.subcopy', to_jsonb('Filter across narrative series, brand commercials, and visual-effects-driven productions. Case study copy includes sample production notes ready for editorial customization.'::text)),

  ('services.eyebrow', to_jsonb('Our Services'::text)),
  ('services.headline', to_jsonb('End-to-End Film & Digital Production'::text)),
  ('services.subcopy', to_jsonb('From concept development and AI storyboarding to multi-camera principal photography, VFX compositing, colour grading, and final broadcast/OTT delivery.'::text)),
  ('services.ai.eyebrow', to_jsonb('The Future of Production'::text)),
  ('services.ai.headline', to_jsonb('AI-Assisted Filmmaking Without Losing the Human Frame'::text)),
  ('services.ai.body', to_jsonb('We use AI where it sharpens preparation—rapid storyboarding, lighting previsualization, and shot iteration—so directors and crews spend set hours capturing authentic performance and craft.'::text)),

  ('about.eyebrow', to_jsonb('About Wings Studios India'::text)),
  ('about.headline', to_jsonb('A Fully Integrated Film Studio in the Heart of Mumbai'::text)),
  ('about.lead', to_jsonb('Wings Studios India is a film and digital production company delivering end-to-end creative and technical execution—from concept development to final master delivery.'::text)),
  ('about.storyParagraph1', to_jsonb('Based in Andheri East, Mumbai''s production corridor, we partner with brands, advertising agencies, and content platforms to craft visual stories that hold attention and endure.'::text)),
  ('about.storyParagraph2', to_jsonb('Our studio workflow bridges classical filmmaking discipline—script craft, production design, lighting, and editorial rhythm—with modern VFX pipelines and AI-assisted previsualization.'::text)),
  ('about.visionEyebrow', to_jsonb('Our Vision'::text)),
  ('about.visionQuote', to_jsonb('To build a future-ready creative studio blending cinematic tradition with emerging technology.'::text)),
  ('about.visionSubtext', to_jsonb('We believe in stories that move people. Our commitment is to push visual boundaries while maintaining the dependability and craft that define great filmmaking.'::text)),
  ('about.founderEyebrow', to_jsonb('Founder'::text)),
  ('about.founderHeadline', to_jsonb('The Visionary Behind the Studio'::text)),
  ('about.teamEyebrow', to_jsonb('Core Team'::text)),
  ('about.teamHeadline', to_jsonb('The People Behind the Frame'::text)),

  ('process.eyebrow', to_jsonb('Production Pipeline'::text)),
  ('process.headline', to_jsonb('From First Brief to Final Master'::text)),
  ('process.subcopy', to_jsonb('Every production moves through five transparent gates with defined deliverables, review links, and technical quality checks.'::text)),

  ('contact.eyebrow', to_jsonb('Get In Touch'::text)),
  ('contact.headline', to_jsonb('Let''s Create Together'::text)),
  ('contact.subcopy', to_jsonb('Tell us what you are producing, your target shoot or delivery window, and how we can collaborate.'::text)),
  ('contact.sla', to_jsonb('Direct producer response within 24 business hours from our Andheri East, Mumbai office.'::text)),

  ('privacy.title', to_jsonb('Privacy Policy'::text)),
  ('privacy.effectiveDate', to_jsonb('Effective Date: December 2026'::text)),
  ('privacy.intro', to_jsonb('Wings Studios India respects your privacy and handles all production briefs, scripts, treatments, and personal contact details with strict studio confidentiality.'::text)),

  ('notFound.code', to_jsonb('ERR // 00:04:04:00'::text)),
  ('notFound.headline', to_jsonb('This Scene Was Left in the Edit Suite.'::text)),
  ('notFound.subcopy', to_jsonb('The page you requested does not exist or has moved to a new reel.'::text)),

  ('studio.stats', '[
    {"id": "stat-projects", "value": "50+", "label": "Completed Projects", "order": 1},
    {"id": "stat-team", "value": "30+", "label": "Crew & Specialists", "order": 2},
    {"id": "stat-est", "value": "2020", "label": "Established in Mumbai", "order": 3}
  ]'::jsonb),

  ('studio.pillars', '[
    {"id": "pillar-story", "title": "Clear Storytelling", "description": "Every frame serves the narrative. We craft stories that resonate, engage, and leave lasting impact.", "order": 1},
    {"id": "pillar-precision", "title": "Technical Precision", "description": "From pre-production planning to post-production finishing, every detail is executed with studio-grade discipline.", "order": 2},
    {"id": "pillar-delivery", "title": "Dependable Delivery", "description": "On time, on budget, on brief. Transparent milestone reviews from first storyboard to final master.", "order": 3}
  ]'::jsonb)
on conflict (key) do update set
  value = excluded.value;

-- ----------------------------------------------------------------------------
-- 3. SHOWREEL
-- ----------------------------------------------------------------------------
insert into public.showreel (
  slug,
  title,
  caption,
  video_url,
  poster_url,
  poster_alt,
  duration,
  year,
  aspect_ratio,
  sort_order,
  status
)
values (
  'studio-showreel-2026',
  'Wings Studios India — Studio Showreel',
  'Narrative series, commercial tabletop craft, VFX compositing, and brand films produced in Mumbai.',
  '/assets/background_video.mp4',
  '/assets/whoweare-section.png',
  'Wings Studios India production team on set',
  '01:12',
  2026,
  '16/9',
  1,
  'published'
)
on conflict (slug) do update set
  title = excluded.title,
  caption = excluded.caption,
  video_url = excluded.video_url,
  poster_url = excluded.poster_url,
  poster_alt = excluded.poster_alt,
  duration = excluded.duration,
  year = excluded.year,
  aspect_ratio = excluded.aspect_ratio,
  sort_order = excluded.sort_order,
  status = excluded.status;

-- ----------------------------------------------------------------------------
-- 4. CATEGORIES (Deterministic UUIDs so projects & project_media stay idempotent)
-- ----------------------------------------------------------------------------
insert into public.categories (id, slug, label, description, sort_order, status)
values
  ('10000000-0000-0000-0000-000000000001', 'series', 'Series', 'Long-form episodic and streaming originals', 1, 'published'),
  ('10000000-0000-0000-0000-000000000002', 'ads', 'Commercials & Ads', 'Brand films, TVCs, and digital product campaigns', 2, 'published'),
  ('10000000-0000-0000-0000-000000000003', 'ai-previs', 'AI Previs & VFX', 'Concept previsualization and visual effects sequences', 3, 'published'),
  ('10000000-0000-0000-0000-000000000004', 'films', 'Feature Films', 'Theatrical and festival narrative features (slate in development)', 4, 'published')
on conflict (slug) do update set
  label = excluded.label,
  description = excluded.description,
  sort_order = excluded.sort_order,
  status = excluded.status;

-- ----------------------------------------------------------------------------
-- 5. PROJECTS
-- ----------------------------------------------------------------------------
insert into public.projects (
  id,
  slug,
  title,
  summary,
  category_id,
  cover_image_url,
  cover_image_alt,
  card_image_url,
  card_image_alt,
  video_url,
  year,
  duration,
  aspect_ratio,
  client_name,
  is_concept,
  is_featured,
  brief,
  concept,
  approach,
  outcome,
  deliverables,
  credits,
  seo_title,
  seo_description,
  og_image_url,
  og_image_alt,
  sort_order,
  status
)
values
  (
    '20000000-0000-0000-0000-000000000001',
    'lankasur',
    'Lankasur',
    'A high-stakes mythological crime-thriller series pairing atmospheric live-action cinematography with dramatic VFX worldbuilding.',
    (select id from public.categories where slug = 'series'),
    '/assets/lankasur.jpg',
    'Lankasur series key poster art',
    '/assets/lankasur.jpg',
    'Lankasur series card key art',
    '/assets/background_video.mp4',
    2025,
    'Episodic Series',
    '16/9',
    'Original Episodic Production (Sample Case Notes)',
    false,
    true,
    'Establish an unmistakable visual mythos capable of anchoring a multi-episode thriller on Indian streaming screens while keeping complex set extensions within episodic production schedules.',
    'Grounded chiaroscuro lighting inspired by classic Indian noir, punctuated by burnt-gold practical firelight and symbolic architectural silhouettes.',
    'Pre-visualized key dramatic beats with AI-assisted mood frames prior to set builds, shot anamorphic principal photography, and completed digital environment extensions, colour grading, and sound design in-house.',
    'Delivered multi-episode 4K UHD masters, title sequence, and promotional trailer assets on schedule.',
    array[
      '4K UHD Episodic Masters',
      'Key Art & Title Sequence',
      'VFX Environment Extensions',
      'Trailer & Social Cutdowns'
    ],
    '[
      {"role": "Studio", "name": "Wings Studios India"},
      {"role": "Founder & Creative Producer", "name": "Gali Muralidhar"},
      {"role": "VFX & Editorial", "name": "Hari Nagendrababu"},
      {"role": "VFX & Compositing", "name": "Shiva"}
    ]'::jsonb,
    'Lankasur — Series Case Study | Wings Studios India',
    'Mythological crime-thriller episodic series produced with live-action cinematography and VFX worldbuilding by Wings Studios India.',
    '/assets/lankasur.jpg',
    'Lankasur series key art',
    1,
    'published'
  ),
  (
    '20000000-0000-0000-0000-000000000002',
    'beanies-coffee',
    'Beanies Coffee',
    'High-craft tabletop and lifestyle commercial celebrating bold aroma, rich crema textures, and kinetic morning energy.',
    (select id from public.categories where slug = 'ads'),
    '/assets/1.png',
    'Beanies Coffee commercial hero still',
    '/assets/1.png',
    'Beanies Coffee commercial card frame',
    '',
    2025,
    '00:45 Commercial',
    '16/9',
    'Beanies Flavour Coffee (Sample Case Notes)',
    false,
    true,
    'Create an instantly appetizing hero commercial and social reel suite that differentiates flavoured instant coffee in a crowded D2C category.',
    'Macro sensory cinema—treating steam, roast granules, and golden liquid pours like luxury perfumery cinematography.',
    'Combined high-speed macro lens work with controlled lighting rigs and crisp rhythmic editorial cuts tailored for both widescreen and vertical social placements.',
    'Full multi-ratio commercial campaign delivered across broadcast digital and vertical social channels.',
    array[
      '45s Master Brand Commercial',
      '15s & 06s Performance Cutdowns',
      '9:16 Reels & Shorts Suite',
      'Product Key Stills'
    ],
    '[
      {"role": "Production House", "name": "Wings Studios India"},
      {"role": "Executive Producer", "name": "Gali Muralidhar"},
      {"role": "Offline / Online Edit & Grade", "name": "Hari Nagendrababu"}
    ]'::jsonb,
    'Beanies Coffee — Commercial Case Study | Wings Studios India',
    'High-speed macro tabletop and lifestyle commercial produced by Wings Studios India.',
    '/assets/1.png',
    'Beanies Coffee commercial frame',
    2,
    'published'
  ),
  (
    '20000000-0000-0000-0000-000000000003',
    'flexy',
    'Flexy',
    'Dynamic commercial film built around clean industrial motion, contemporary pacing, and tactile product storytelling.',
    (select id from public.categories where slug = 'ads'),
    '/assets/2.png',
    'Flexy brand film campaign still',
    '/assets/2.png',
    'Flexy commercial card frame',
    '',
    2024,
    '00:60 Brand Film',
    '16/9',
    'Flexy Brand Campaign (Sample Case Notes)',
    false,
    true,
    'Translate functional product versatility into a confident, modern brand film that resonates across digital and retail touchpoints.',
    'Seamless visual transitions linking everyday environments with crisp studio product hero moments.',
    'Storyboards and camera blocking were pre-timed in pre-production so match-cuts landed effortlessly in editorial and motion-graphics finishing.',
    'Delivered 60-second hero film and modular product focus edits for digital retail rollout.',
    array[
      '60s Master Digital Commercial',
      '20s Product Focus Edits',
      'Motion Graphics Package'
    ],
    '[
      {"role": "Production House", "name": "Wings Studios India"},
      {"role": "Business Development", "name": "Vaishali P Jadhav"},
      {"role": "Post & VFX", "name": "Shiva"}
    ]'::jsonb,
    'Flexy — Brand Film Case Study | Wings Studios India',
    'Commercial campaign and motion graphics produced by Wings Studios India.',
    '/assets/2.png',
    'Flexy commercial frame',
    3,
    'published'
  ),
  (
    '20000000-0000-0000-0000-000000000004',
    'mussc',
    'Mussc',
    'Mood-driven commercial piece pairing sculpted contrast lighting with sound-first editorial momentum.',
    (select id from public.categories where slug = 'ads'),
    '/assets/4.png',
    'Mussc lifestyle commercial master frame',
    '/assets/4.png',
    'Mussc commercial card frame',
    '',
    2024,
    '00:40 Commercial',
    '16/9',
    'Mussc Lifestyle Campaign (Sample Case Notes)',
    false,
    true,
    'Craft a visually distinctive digital campaign that elevates brand perception within the first three seconds of playback.',
    'High-contrast silhouette framing and warm metallic highlights synced tightly to custom sound design.',
    'Executed single-stage studio photography in Mumbai followed by bespoke colour grading and sound mixing.',
    'Delivered 40-second hero piece and graded stills suite.',
    array[
      '40s Hero Film',
      'Social Teaser Cutdowns',
      'Colour-Graded Key Stills'
    ],
    '[
      {"role": "Production House", "name": "Wings Studios India"},
      {"role": "Editorial & VFX", "name": "Hari Nagendrababu"}
    ]'::jsonb,
    'Mussc — Commercial Case Study | Wings Studios India',
    'Lifestyle brand commercial produced and graded by Wings Studios India.',
    '/assets/4.png',
    'Mussc commercial frame',
    4,
    'published'
  ),
  (
    '20000000-0000-0000-0000-000000000005',
    'capuf-embedded',
    'Capuf-Embedded',
    'Precision technology showcase turning complex embedded hardware engineering into clear, executive-ready visual narrative.',
    (select id from public.categories where slug = 'ads'),
    '/assets/3.png',
    'Capuf-Embedded hardware product film frame',
    '/assets/3.png',
    'Capuf-Embedded product film card',
    '',
    2024,
    '01:15 Product Film',
    '16/9',
    'Capuf Embedded Systems (Sample Case Notes)',
    false,
    false,
    'Demystify embedded engineering capabilities for enterprise buyers through clean macro visuals and structured motion callouts.',
    'Architectural dark-field hardware photography accented with restrained technical callout graphics.',
    'Combined macro product cinematography with clean 2.5D composited callouts and authoritative pacing.',
    'Delivered 75-second enterprise overview film and website hero loop.',
    array[
      '75s Enterprise Overview Film',
      'Website Hero Loop',
      'Technical Feature Vignettes'
    ],
    '[
      {"role": "Production House", "name": "Wings Studios India"},
      {"role": "VFX & Motion Graphics", "name": "Shiva"}
    ]'::jsonb,
    'Capuf-Embedded — Product Film | Wings Studios India',
    'Enterprise hardware product film and 2.5D motion callouts by Wings Studios India.',
    '/assets/3.png',
    'Capuf-Embedded product film frame',
    5,
    'published'
  ),
  (
    '20000000-0000-0000-0000-000000000006',
    'neural-previs-reel',
    'Anamorphic Previs Study (Sample)',
    'Internal studio look-development study translating script pages into lens-accurate animatics before set construction.',
    (select id from public.categories where slug = 'ai-previs'),
    '',
    'Anamorphic previsualization placeholder frame',
    '',
    'Anamorphic previsualization card placeholder',
    '',
    2026,
    '00:50 Previs Study',
    '2.39/1',
    'Wings Studios Internal R&D (Sample Placeholder)',
    true,
    false,
    'Demonstrate how directorial framing, focal-length selection, and lighting mood can be validated days before principal photography.',
    'Pair traditional shot-listing discipline with rapid AI concept frames and 3D camera blocking.',
    'Generated lighting mood boards, blocked virtual 35mm and 65mm anamorphic camera moves, and packaged a shot-by-shot production bible for on-set department heads.',
    'Reduced on-set setup ambiguity and accelerated lighting pre-rig decisions.',
    array[
      '2.39:1 Previs Animatic',
      'Lighting & Colour Script',
      'Camera & Lens Blocking Deck'
    ],
    '[
      {"role": "Studio R&D", "name": "Wings Studios India"},
      {"role": "Creative Direction", "name": "Gali Muralidhar"}
    ]'::jsonb,
    'Anamorphic Previs Study | Wings Studios India',
    'AI-assisted previsualization and virtual lens blocking study by Wings Studios India.',
    '',
    'Anamorphic previs social preview',
    6,
    'published'
  )
on conflict (slug) do update set
  title = excluded.title,
  summary = excluded.summary,
  category_id = excluded.category_id,
  cover_image_url = excluded.cover_image_url,
  cover_image_alt = excluded.cover_image_alt,
  card_image_url = excluded.card_image_url,
  card_image_alt = excluded.card_image_alt,
  video_url = excluded.video_url,
  year = excluded.year,
  duration = excluded.duration,
  aspect_ratio = excluded.aspect_ratio,
  client_name = excluded.client_name,
  is_concept = excluded.is_concept,
  is_featured = excluded.is_featured,
  brief = excluded.brief,
  concept = excluded.concept,
  approach = excluded.approach,
  outcome = excluded.outcome,
  deliverables = excluded.deliverables,
  credits = excluded.credits,
  seo_title = excluded.seo_title,
  seo_description = excluded.seo_description,
  og_image_url = excluded.og_image_url,
  og_image_alt = excluded.og_image_alt,
  sort_order = excluded.sort_order,
  status = excluded.status;

-- ----------------------------------------------------------------------------
-- 6. PROJECT MEDIA (Gallery Stills & Intentional Placeholder Frames)
-- ----------------------------------------------------------------------------
insert into public.project_media (
  id,
  project_id,
  media_type,
  url,
  alt_text,
  poster_url,
  poster_alt,
  caption,
  aspect_ratio,
  sort_order,
  status
)
values
  ('30000000-0000-0000-0000-000000000001', (select id from public.projects where slug = 'lankasur'), 'image', '/assets/lankasur.jpg', 'Lankasur key poster art and tonal grade reference', '', '', 'Key poster art and tonal grade reference', '16/9', 1, 'published'),
  ('30000000-0000-0000-0000-000000000002', (select id from public.projects where slug = 'lankasur'), 'image', '', 'Lankasur on-set lighting breakdown still', '', '', 'On-set lighting breakdown still (placeholder slot)', '16/9', 2, 'published'),
  ('30000000-0000-0000-0000-000000000003', (select id from public.projects where slug = 'lankasur'), 'image', '', 'Lankasur VFX composite pass frame', '', '', 'VFX composite pass frame (placeholder slot)', '4/5', 3, 'published'),

  ('30000000-0000-0000-0000-000000000004', (select id from public.projects where slug = 'beanies-coffee'), 'image', '/assets/1.png', 'Hero commercial frame for Beanies Coffee', '', '', 'Hero commercial frame — Beanies Coffee', '16/9', 1, 'published'),
  ('30000000-0000-0000-0000-000000000005', (select id from public.projects where slug = 'beanies-coffee'), 'image', '', 'Macro tabletop rig behind the scenes', '', '', 'Macro tabletop rig BTS (placeholder slot)', '16/9', 2, 'published'),

  ('30000000-0000-0000-0000-000000000006', (select id from public.projects where slug = 'flexy'), 'image', '/assets/2.png', 'Principal campaign still for Flexy', '', '', 'Principal campaign still — Flexy', '16/9', 1, 'published'),
  ('30000000-0000-0000-0000-000000000007', (select id from public.projects where slug = 'flexy'), 'image', '', 'Flexy studio lighting setup still', '', '', 'Studio lighting setup still (placeholder slot)', '16/9', 2, 'published'),

  ('30000000-0000-0000-0000-000000000008', (select id from public.projects where slug = 'mussc'), 'image', '/assets/4.png', 'Graded master frame for Mussc', '', '', 'Graded master frame — Mussc', '16/9', 1, 'published'),

  ('30000000-0000-0000-0000-000000000009', (select id from public.projects where slug = 'capuf-embedded'), 'image', '/assets/3.png', 'Hardware showcase frame for Capuf-Embedded', '', '', 'Hardware showcase frame — Capuf-Embedded', '16/9', 1, 'published'),
  ('30000000-0000-0000-0000-000000000010', (select id from public.projects where slug = 'capuf-embedded'), 'image', '', 'Capuf-Embedded motion callout breakdown', '', '', 'Motion callout breakdown (placeholder slot)', '16/9', 2, 'published'),

  ('30000000-0000-0000-0000-000000000011', (select id from public.projects where slug = 'neural-previs-reel'), 'image', '/assets/ai-film.png', 'Concept visualization mood plate', '', '', 'Concept visualization mood plate', '4/3', 1, 'published'),
  ('30000000-0000-0000-0000-000000000012', (select id from public.projects where slug = 'neural-previs-reel'), 'image', '', 'Comparison live-action plate', '', '', 'Comparison live-action plate (coming soon)', '2.39/1', 2, 'published')
on conflict (id) do update set
  project_id = excluded.project_id,
  media_type = excluded.media_type,
  url = excluded.url,
  alt_text = excluded.alt_text,
  poster_url = excluded.poster_url,
  poster_alt = excluded.poster_alt,
  caption = excluded.caption,
  aspect_ratio = excluded.aspect_ratio,
  sort_order = excluded.sort_order,
  status = excluded.status;

-- ----------------------------------------------------------------------------
-- 7. SERVICES
-- ----------------------------------------------------------------------------
insert into public.services (
  slug,
  service_number,
  title,
  summary,
  description,
  cover_image_url,
  cover_image_alt,
  deliverables,
  workflow_highlights,
  sort_order,
  status
)
values
  (
    'pre-production',
    '01',
    'Pre-Production',
    'From concept to script to storyboard—we lay the creative and logistical foundation for dependable shoots.',
    'Great films are won before the camera rolls. Our Mumbai pre-production unit develops treatments, scripts, shot lists, budgets, casting, and location locks so every shoot day runs with calm precision.',
    '/assets/pre-production.png',
    'Pre-production storyboarding and script breakdown desk',
    array[
      'Concept & Creative Treatment Development',
      'Scriptwriting, Shot Lists & Storyboarding',
      'Location Scouting & Permitting',
      'Casting, Styling & Production Scheduling'
    ],
    '{}',
    1,
    'published'
  ),
  (
    'production',
    '02',
    'Production',
    'Cinema-grade camera packages, experienced Mumbai crew, and disciplined direction on set and on location.',
    'Whether shooting a multi-episode streaming series, a macro tabletop commercial, or an on-location brand anthem, our production crews scale cleanly to the brief''s creative and technical demands.',
    '/assets/production.png',
    'Film crew operating cinema camera rig on set',
    array[
      'Principal Photography & Cinematography',
      'Multi-Camera & High-Speed Tabletop Setups',
      'Production Design, Lighting & Art Direction',
      'On-Set Direction, DIT & Live Client Village'
    ],
    '{}',
    2,
    'published'
  ),
  (
    'post-production',
    '03',
    'Post-Production & VFX',
    'Editorial rhythm, CGI & VFX compositing, colour grading, and theatrical/broadcast sound finishing.',
    'Our in-house editorial and VFX artists shape narrative momentum, build seamless visual effects extensions, grade for theatrical/OTT/digital colour spaces, and master final deliverables.',
    '/assets/post-production.png',
    'Post-production colour grading and VFX suite',
    array[
      'Offline & Online Narrative Editing',
      'VFX Compositing, Cleanup & Motion Graphics',
      'Colour Grading & Look Finishing',
      'Sound Design, Foley, Mixing & Multi-Format Mastering'
    ],
    '{}',
    3,
    'published'
  ),
  (
    'ai-assisted-filmmaking',
    '04',
    'AI-Assisted Filmmaking',
    'Accelerate concept visualization, storyboarding, and pre-production iteration while preserving human craft.',
    'We integrate AI tools responsibly into pre-production and look-development—allowing clients and directors to audition visual worlds, lighting schemes, and camera compositions rapidly before committing full set budgets.',
    '/assets/ai-film.png',
    'AI-assisted concept visualization and shot planning',
    array[
      'AI-Assisted Storyboards & Animatics',
      'Lighting & Set Concept Visualization',
      'Script Breakdown & Shot Exploration',
      'Hybrid Live-Action + Generative VFX Workflows'
    ],
    array[
      'Compress visual look-dev from weeks to days',
      'Align brand stakeholders on mood before shoot day',
      'Human directorial & colour craft on every final frame'
    ],
    4,
    'published'
  )
on conflict (slug) do update set
  service_number = excluded.service_number,
  title = excluded.title,
  summary = excluded.summary,
  description = excluded.description,
  cover_image_url = excluded.cover_image_url,
  cover_image_alt = excluded.cover_image_alt,
  deliverables = excluded.deliverables,
  workflow_highlights = excluded.workflow_highlights,
  sort_order = excluded.sort_order,
  status = excluded.status;

-- ----------------------------------------------------------------------------
-- 8. PROCESS STEPS
-- ----------------------------------------------------------------------------
insert into public.process_steps (
  slug,
  step_number,
  title,
  subtitle,
  duration_badge,
  description,
  deliverables,
  image_url,
  image_alt,
  sort_order,
  status
)
values
  (
    'discovery-brief',
    '01',
    'Discovery & Creative Brief',
    'Aligning objective, audience, tone, and scope',
    'Gate 01 · Brief Lock',
    'We unpack your script, brand objective, target platforms, budget parameters, and delivery dates into a clear production roadmap.',
    array[
      'Scoped Production Brief',
      'Indicative Schedule & Budget Architecture',
      'Creative Direction References'
    ],
    '/assets/whoweare-section.png',
    'Creative discovery meeting at Wings Studios India',
    1,
    'published'
  ),
  (
    'script-ai-previs',
    '02',
    'Script, Storyboard & AI Previs',
    'Seeing the film before stepping onto the floor',
    'Gate 02 · Visual Blueprint',
    'Scripts are broken into shot lists, AI-assisted concept frames, casting decks, and confirmed locations so every department shares one visual blueprint.',
    array[
      'Shooting Script & Director''s Treatment',
      'Storyboard / Previs Animatic',
      'Confirmed Cast, Crew & Call Sheets'
    ],
    '/assets/pre-production.png',
    'Storyboard and previsualization frames',
    2,
    'published'
  ),
  (
    'principal-photography',
    '03',
    'Principal Photography',
    'Studio-grade execution on set and location',
    'Gate 03 · Production',
    'Our cinematographers, gaffers, art directors, and line producers capture every scheduled setup with live monitor review and redundant media backup.',
    array[
      '4K+ Camera Originals & Verified Backups',
      'On-Set Proxy Dailies',
      'VFX Tracking & Lighting Reference Plates'
    ],
    '/assets/production.png',
    'Principal photography camera crew on set',
    3,
    'published'
  ),
  (
    'editorial-vfx-grade',
    '04',
    'Editorial, VFX & Colour Grade',
    'Sculpting pace, atmosphere, and sonic depth',
    'Gate 04 · Post Suite',
    'Rough cuts progress cleanly through frame-accurate review links into VFX compositing, bespoke colour grading, original score, and sound mixing.',
    array[
      'Timecoded Client Review Cuts',
      'Final VFX Composites & Motion Titles',
      'Graded Picture & Mastered Audio Mix'
    ],
    '/assets/post-production.png',
    'Editorial and colour grading workstation',
    4,
    'published'
  ),
  (
    'master-delivery',
    '05',
    'Multi-Platform Master Delivery',
    'Broadcast, OTT, and social aspect-ratio handoff',
    'Gate 05 · Final Master',
    'Final QC-verified masters, aspect-ratio cutdowns (16:9, 2.39:1, 9:16, 1:1), clean splits, and archival project bundles are delivered ready for air.',
    array[
      'Master ProRes / H.264 / OTT Deliverables',
      'Platform-Specific Aspect Cutdowns',
      'Clean Textless Masters & Archival Backup'
    ],
    '',
    'Final master delivery slate',
    5,
    'published'
  )
on conflict (slug) do update set
  step_number = excluded.step_number,
  title = excluded.title,
  subtitle = excluded.subtitle,
  duration_badge = excluded.duration_badge,
  description = excluded.description,
  deliverables = excluded.deliverables,
  image_url = excluded.image_url,
  image_alt = excluded.image_alt,
  sort_order = excluded.sort_order,
  status = excluded.status;

-- ----------------------------------------------------------------------------
-- 9. TEAM MEMBERS
-- ----------------------------------------------------------------------------
insert into public.team_members (
  slug,
  name,
  role,
  bio,
  photo_url,
  photo_alt,
  is_founder,
  linkedin_url,
  imdb_url,
  sort_order,
  status
)
values
  (
    'gali-muralidhar',
    'Gali Muralidhar',
    'Founder & Creative Director',
    'With over 15 years in the Indian film industry, Gali Muralidhar has led narrative and commercial productions that pair classical storytelling discipline with modern filmmaking technology.',
    '/assets/galimurli.jpg',
    'Portrait of Gali Muralidhar, Founder of Wings Studios India',
    true,
    '',
    '',
    0,
    'published'
  ),
  (
    'hari-nagendrababu',
    'Hari Nagendrababu',
    'VFX Artist & Editor',
    'Shapes narrative editorial rhythm, visual effects compositing, and finishing pipelines across series and brand films.',
    '/assets/hari.jpg',
    'Portrait of Hari Nagendrababu, VFX Artist and Editor',
    false,
    '',
    '',
    1,
    'published'
  ),
  (
    'vaishali-p-jadhav',
    'Vaishali P Jadhav',
    'Business Development Executive',
    'Partners with brands, agencies, and production stakeholders from initial brief intake through milestone delivery.',
    '/assets/team-member1.jpg',
    'Portrait of Vaishali P Jadhav, Business Development Executive',
    false,
    '',
    '',
    2,
    'published'
  ),
  (
    'shiva',
    'Shiva',
    'VFX Artist & Editor',
    'Specializes in digital compositing, motion graphics, and post-production finishing.',
    '/assets/shiva.jpg',
    'Portrait of Shiva, VFX Artist and Editor',
    false,
    '',
    '',
    3,
    'published'
  )
on conflict (slug) do update set
  name = excluded.name,
  role = excluded.role,
  bio = excluded.bio,
  photo_url = excluded.photo_url,
  photo_alt = excluded.photo_alt,
  is_founder = excluded.is_founder,
  linkedin_url = excluded.linkedin_url,
  imdb_url = excluded.imdb_url,
  sort_order = excluded.sort_order,
  status = excluded.status;

commit;
