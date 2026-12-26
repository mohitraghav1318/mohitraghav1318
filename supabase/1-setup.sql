-- Tables, access rules and the sign-in limit for the portfolio.
-- Safe to run more than once.

create table if not exists public.items (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('projects', 'experience', 'skills')),
  slug text not null check (slug ~ '^[a-z0-9-]{1,70}$'),
  position integer not null default 0,
  published boolean not null default false,
  data jsonb not null check (jsonb_typeof(data) = 'object' and pg_column_size(data) < 60000),
  updated_at timestamptz not null default now(),
  unique (kind, slug)
);

-- The only accounts that may edit.
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);

-- Recent sign-in tries. Only the server can touch this table.
create table if not exists public.tries (
  key text not null,
  at timestamptz not null default now()
);
create index if not exists tries_key_at on public.tries (key, at);

-- True only for an account in the admins table that has passed the second step (aal2).
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce((select auth.jwt() ->> 'aal') = 'aal2', false)
     and exists (select 1 from public.admins where user_id = (select auth.uid()));
$$;

alter table public.items enable row level security;
alter table public.admins enable row level security;
alter table public.tries enable row level security;

drop policy if exists "Anyone can read published items" on public.items;
create policy "Anyone can read published items" on public.items for select to anon, authenticated using (published);
drop policy if exists "Admins can read everything" on public.items;
create policy "Admins can read everything" on public.items for select to authenticated using ((select public.is_admin()));
drop policy if exists "Admins can add" on public.items;
create policy "Admins can add" on public.items for insert to authenticated with check ((select public.is_admin()));
drop policy if exists "Admins can change" on public.items;
create policy "Admins can change" on public.items for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
drop policy if exists "Admins can delete" on public.items;
create policy "Admins can delete" on public.items for delete to authenticated using ((select public.is_admin()));

-- No policies on admins and tries: nobody can reach them through the API.
revoke all on public.items, public.admins, public.tries from anon, authenticated;
grant select on public.items to anon;
grant select, insert, update, delete on public.items to authenticated;

-- Saves a new order in one step.
create or replace function public.reorder_items(p_kind text, p_ids uuid[]) returns void
language sql security invoker set search_path = '' as $$
  update public.items i set position = o.n, updated_at = now()
  from unnest(p_ids) with ordinality as o (id, n)
  where i.id = o.id and i.kind = p_kind;
$$;

-- Records a try and answers whether it is allowed. The lock makes it exact even if many arrive at once.
create or replace function public.register_try(p_key text, p_max integer, p_minutes integer) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  perform pg_advisory_xact_lock(hashtextextended(p_key, 0));
  delete from public.tries where at < now() - interval '1 day';
  if (select count(*) from public.tries where key = p_key and at > now() - make_interval(mins => p_minutes)) >= p_max then
    return false;
  end if;
  insert into public.tries (key) values (p_key);
  return true;
end $$;

create or replace function public.clear_tries(p_keys text[]) returns void
language sql security definer set search_path = '' as $$
  delete from public.tries where key = any (p_keys);
$$;

revoke all on function public.is_admin(), public.reorder_items(text, uuid[]), public.register_try(text, integer, integer), public.clear_tries(text[]) from public, anon, authenticated;
grant execute on function public.is_admin(), public.reorder_items(text, uuid[]) to authenticated;
grant execute on function public.register_try(text, integer, integer), public.clear_tries(text[]) to service_role;

-- The starting content. Items that already exist are left as they are.
insert into public.items (kind, slug, position, published, data) values
  ('projects', 'hikaricv', 1, true, '{"name":"HikariCV","group":"Personal","text":"Compares your resume with a job description, then gives you likely interview questions and a study plan.","stack":"React, Vite, GSAP, SCSS, Node.js, Express, MongoDB, Gemini","live":"https://hikari-cv.vercel.app/","code":"https://github.com/mohitraghav1318/hikaricv-2.0","img":{"src":"/images/projects/hikaricv.webp","w":1600,"h":929},"imgName":"Landing page","cutout":false,"ground":"#E9A9B4","overview":"You upload a resume as a PDF, describe yourself and paste a job description. Gemini compares them and returns a report: how well you match, what you may be asked, what you are missing and how to prepare. I built it alone, from June to August 2026.","shots":[{"name":"Dashboard","img":{"src":"/images/projects/hikaricv-dashboard.webp","w":1600,"h":792}}],"built":[{"title":"The interview report","text":"A match score, technical and behavioural questions with suggested answers, skill gaps by severity, and a day-by-day plan. A Zod schema sets the shape of what Gemini returns."},{"title":"A resume for the job","text":"Gemini writes a version of the resume for that job, and Puppeteer turns it into a PDF."},{"title":"Accounts","text":"Sign-up with email verification, password reset, hashed passwords, and sessions kept in HTTP-only cookies."}],"solved":[{"title":"Bad uploads reaching the AI","text":"The file and the text in it are checked first, so an empty or wrong upload is turned away before it uses a Gemini request."},{"title":"Repeated sign-in attempts","text":"Sign-in, sign-up and password reset are rate limited, and signing out blocks the old token."}],"home":true}'::jsonb),
  ('projects', 'sakhi-setu', 2, true, '{"name":"Sakhi Setu","group":"Personal","text":"Free courses in Hindi and a small online shop for women in rural Self Help Groups.","stack":"Next.js, React, SCSS, Node.js, Express, PostgreSQL, Prisma, Cloudinary, Gemini","live":"https://sakhisetulms.vercel.app/","code":"https://github.com/mohitraghav1318/sakhi-setu","img":{"src":"/images/projects/sakhi-setu.webp","w":1440,"h":900},"imgName":"","cutout":false,"ground":"#E3CF62","overview":"सखी सेतु is my fifth semester project. A member learns a skill from video lessons, then opens her own shop and sells what she makes. Buyers reach her by phone, WhatsApp or an enquiry. It works in Hindi and English.","shots":[],"built":[{"title":"Courses","text":"Video lessons with enrolment, a community for each course, and an AI helper that answers doubts using the lesson notes."},{"title":"Shops","text":"Each member can open a shop and add products with up to four photos, stored on Cloudinary."},{"title":"Buy requests","text":"Buyers can post what they are looking for, so sellers can find them."},{"title":"Roles and moderation","text":"Members, buyers and administrators each have their own access. Administrators manage courses, with AI help to draft an outline, and moderate what is posted."}],"solved":[],"home":true}'::jsonb),
  ('projects', 'developer-portfolio', 3, true, '{"name":"This portfolio","group":"Personal","text":"The site you are looking at, with a private editor behind it.","stack":"Next.js, React, TypeScript, SCSS, Supabase, Cloudinary","live":"https://mohitraghav1318.vercel.app/","code":"https://github.com/mohitraghav1318/mohitraghav1318","img":{"src":"/images/projects/portfolio.webp","w":1440,"h":900},"imgName":"","cutout":false,"ground":"#A3B4D8","overview":"My own site. Projects, experience and skills live in a database, so I can update them without touching the code.","shots":[],"built":[{"title":"A private editor","text":"Password and authenticator code to get in, with a limit on attempts. I can add, reorder, hide and delete anything on the site."},{"title":"Rules in the database","text":"Supabase row level security means visitors can only read what is published, even if they skip the site and call the database."}],"solved":[],"home":false}'::jsonb),
  ('projects', 'dms-dictate', 4, true, '{"name":"DMS Dictate","group":"Personal","text":"Voice typing for the Linux desktop: press a key, speak, and the text appears at your cursor.","stack":"QML, Bash, whisper.cpp","live":"","code":"https://github.com/mohitraghav1318/dms-dictate","img":{"src":"/images/projects/dictate.webp","w":579,"h":340},"imgName":"","cutout":false,"ground":"#C3BCE0","overview":"A plugin for DankMaterialShell. Press a shortcut, speak, press it again, and your words are typed wherever the cursor is. Speech is turned into text on your own computer by default.","shots":[],"built":[{"title":"Local by default","text":"whisper.cpp runs on the computer, so the recording does not leave it. faster-whisper or a cloud API can be used instead."},{"title":"Typing anywhere","text":"The text is typed into the open window, or copied to the clipboard."},{"title":"Settings and custom words","text":"The shortcut can be changed from the settings page, and names it often gets wrong can be added to a word list."}],"solved":[],"home":false}'::jsonb),
  ('projects', 'broke-together', 5, true, '{"name":"Broke Together","group":"Personal","text":"A shared notebook for group expenses that works out who owes whom.","stack":"Next.js, React, TypeScript, Tailwind CSS, Firebase","live":"https://broketogether.vercel.app/","code":"https://github.com/mohitraghav1318/Broke-Together","img":{"src":"/images/projects/broke-together.webp","w":1600,"h":811},"imgName":"","cutout":false,"ground":"#A5CDBB","overview":"Friends join one notebook, add what each person paid, and get a list of who should pay whom. There is a separate page for personal expenses.","shots":[],"built":[{"title":"Shared notebooks","text":"Create one or join one, then add expenses and loans. Changes show up for everyone as they happen, through Firestore."},{"title":"Splitting and settling","text":"An expense can be split between only the friends it involves, and the settlement is calculated from every entry."},{"title":"Reports","text":"Charts by category, and a PDF to download."}],"solved":[],"home":true}'::jsonb),
  ('projects', 'take-table', 6, true, '{"name":"Take Table","group":"Personal","text":"A point of sale system for restaurants and cafes that keeps working without internet. In development.","stack":"Electron","live":"https://taketable.vercel.app/","code":"","img":{"src":"/images/projects/take-table.webp","w":1373,"h":868},"imgName":"","cutout":false,"ground":"#A8B79A","overview":"A desktop point of sale system for restaurants and cafes of any size, built with Electron. It is meant for taking orders, printing kitchen tickets, following tables and closing bills, even when the internet is down. It comes in three modes: Basic, Standard and Pro. The app is still in development. The website that introduces it is live.","shots":[],"built":[],"solved":[],"home":false}'::jsonb),
  ('projects', 'digital-lifterz-website', 7, true, '{"name":"Digital Lifterz","group":"Freelance","text":"The website of a marketing agency, with an admin panel for its services.","stack":"React, Vite, Tailwind CSS, Framer Motion, Node.js","live":"https://digital-lifterz.vercel.app/","code":"https://github.com/mohitraghav1318/digital-lifterz","img":{"src":"/images/projects/digital-lifterz.webp","w":1373,"h":868},"imgName":"","cutout":false,"ground":"#0B3F3B","overview":"A site for a digital marketing agency: home, services and about, plus a private panel where the services can be edited.","shots":[],"built":[{"title":"An admin panel","text":"Services can be added and changed without touching the code. Sign-in uses a hashed password, a signed session cookie and a limit on attempts."},{"title":"Pages that search engines can read","text":"Each page is rendered to HTML when the site is built."}],"solved":[],"home":true}'::jsonb),
  ('projects', 'gramin-golden', 8, true, '{"name":"Gramin Golden","group":"Freelance","text":"An online shop for sweets, ghee and dairy. I built its Razorpay payments and improved its interface.","stack":"Razorpay, Cloudflare","live":"https://gramingolden.com/","code":"","img":{"src":"/images/projects/gramin-golden.webp","w":1373,"h":868},"imgName":"","cutout":false,"ground":"#E0A69D","overview":"Gramin Golden sells sweets, ghee and dairy, and takes catering enquiries, in Hindi and English. The client came with a working shop. I added online payments and improved how it looks and works.","shots":[],"built":[{"title":"Razorpay payments","text":"Customers pay a 25% advance online and the rest in cash on delivery, or the full amount online."},{"title":"A better interface","text":"I reworked the shop’s design to make it easier to use."}],"solved":[],"home":false}'::jsonb),
  ('projects', 'trikon-hackathon-platform', 9, true, '{"name":"TRIKON 3.0","group":"Society","text":"The website, QR passes and bulk mail for my college’s 28-hour hackathon. I built it alone.","stack":"React, Vite, Tailwind CSS, Firebase, Python","live":"https://www.intelliamiet.in/trikon/trikon2026","code":"","img":{"src":"/images/projects/trikon.webp","w":1600,"h":764},"imgName":"","cutout":false,"ground":"#9FC6CE","overview":"TRIKON 3.0 was a 28-hour offline hackathon run by Intellia Society at MIET in April 2026. I built its website and the tools behind the event alone. Trix, the chatbot, was made by a team of three.","shots":[],"built":[{"title":"The event site","text":"The timeline, tracks, prizes, jury, mentors and sponsors on one page."},{"title":"QR passes","text":"A small app that makes QR codes and scans them at the event, protected by a passcode."},{"title":"Bulk mail","text":"A Python script that sends each participant an email with their own QR code attached."},{"title":"Trix, with a team","text":"A chatbot that answers questions from the event’s own notes. Three of us built it with Flask, LangChain, FAISS, Gemini and Groq."}],"solved":[],"home":true}'::jsonb),
  ('projects', 'eureka-society', 10, true, '{"name":"Eureka Society","group":"Society","text":"The site and platform of a college society, with bulk mail, access roles and audit logs.","stack":"Next.js, JavaScript, Firebase","live":"https://eurekasociety.vercel.app/","code":"","img":{"src":"/images/projects/eureka-society.webp","w":1600,"h":929},"imgName":"","cutout":false,"ground":"#A9BBD6","overview":"Eureka is a technical society at my college, and I am its Technical Head. I built its public site and the tools its team works with. A junior built the hiring portal under my guidance.","shots":[],"built":[{"title":"The public site","text":"Events, the team and feedback."},{"title":"Bulk mail","text":"Recipients come from a CSV, and each one can get their own attachment."},{"title":"Roles and audit logs","text":"People see what their role allows, and administrative actions are logged."}],"solved":[],"home":true}'::jsonb),
  ('projects', 'intellia', 11, true, '{"name":"Intellia","group":"Society","text":"The website of my college’s AI and ML society, built with its team.","stack":"React, Node.js, Firebase","live":"https://www.intelliamiet.in/","code":"","img":{"src":"/images/projects/intellia.webp","w":1600,"h":801},"imgName":"","cutout":false,"ground":"#A6C3D3","overview":"The public site of Intellia, the AI and ML society at MIET, where I am Technical Head. It shows upcoming and past events, a gallery and the team. It is a team project.","shots":[],"built":[],"solved":[],"home":false}'::jsonb),
  ('experience', 'bexra', 1, true, '{"name":"Bexra","short":"Bexra","role":"Software development intern","start":"August 2026","end":"","text":"I work on databases, authentication and the frontend.","brief":"Databases, authentication and frontend work, in Django and Next.js.","did":"Database management\nAuthentication\nFrontend development","stack":"Django, Next.js, React, TypeScript, Supabase","used":"Django, Supabase, Authentication, React, Next.js, TypeScript","img":null,"num":"","numLabel":"","ground":"#0B3F3B","study":false}'::jsonb),
  ('experience', 'eureka', 2, true, '{"name":"Eureka Society","short":"Eureka","role":"Technical Head","start":"September 2026","end":"","text":"I build and maintain the platform the society runs on.","brief":"I build and maintain the society’s platform, including its bulk mail, access roles and audit logs.","did":"The society’s website\nBulk mail with personal attachments\nAccess roles and audit logs\nA hiring portal, built by a junior under my guidance","stack":"Next.js, JavaScript, Firebase","used":"Firebase, Authentication, Next.js, JavaScript","img":{"src":"/images/me/poster-eureka.webp","w":704,"h":938},"num":"","numLabel":"","ground":"#E3CF62","study":false}'::jsonb),
  ('experience', 'intellia', 3, true, '{"name":"Intellia Society","short":"Intellia","role":"Technical Head","start":"August 2025","end":"","text":"I lead the technical side of my college’s AI and ML society, and built the site and tools for its TRIKON 3.0 hackathon.","brief":"I built the TRIKON 3.0 hackathon site, its QR passes and its bulk mail.","did":"The TRIKON 3.0 site, on my own\nQR passes and bulk mail for the event\nTrix, the event chatbot, in a team of three\nThe society’s website, with the team","stack":"React, Firebase, Python, LangChain","used":"React, Node.js, Firebase, Python, LangChain, FAISS, Groq, Gemini","img":{"src":"/images/me/poster-intellia.webp","w":704,"h":938},"num":"","numLabel":"","ground":"#E0A69D","study":false}'::jsonb),
  ('experience', 'miet', 4, true, '{"name":"MIET Meerut","short":"MIET Meerut","role":"B.Tech in Computer Science","start":"2024","end":"2028","text":"Specialising in AI and ML, with data structures, operating systems and Java alongside.","brief":"Specialising in AI and ML.","did":"","stack":"","used":"","img":null,"num":"","numLabel":"","ground":"#A9BBD6","study":true}'::jsonb),
  ('skills', 'backend-and-databases', 1, true, '{"learn":false,"name":"Backend and databases","note":"My strongest side.","items":"Node.js\nExpress\nDjango\nPostgreSQL\nMongoDB\nSupabase\nMongoose\nFirebase\nAuthentication\nREST APIs","large":true}'::jsonb),
  ('skills', 'frontend', 2, true, '{"learn":false,"name":"Frontend","note":"Interfaces with motion and detail.","items":"React\nNext.js\nVite\nGSAP\nSCSS\nHTML and CSS","large":false}'::jsonb),
  ('skills', 'languages', 3, true, '{"learn":false,"name":"Languages","note":"What everything else is written in.","items":"JavaScript\nTypeScript\nPython\nJava","large":false}'::jsonb),
  ('skills', 'ai-tools', 4, true, '{"learn":false,"name":"AI tools","note":"Putting models inside products.","items":"LangChain\nFAISS\nGroq\nGemini\nfaster-whisper","large":false}'::jsonb),
  ('skills', 'everyday-tools', 5, true, '{"learn":false,"name":"Everyday tools","note":"How the work ships.","items":"Git\nGitHub\nDocker\nLinux\nVS Code","large":false}'::jsonb),
  ('skills', 'learning-now', 6, true, '{"learn":true,"name":"Learning now","parts":[{"title":"Data structures in Java","text":"Building a stronger foundation alongside my degree."},{"title":"AWS and the cloud","text":"Starting with the fundamentals."}]}'::jsonb)
on conflict (kind, slug) do nothing;

select kind, count(*) from public.items group by kind order by kind;
