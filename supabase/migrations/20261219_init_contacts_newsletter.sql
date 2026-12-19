create table if not exists public.contacts (
  id bigint generated always as identity primary key,
  name text not null check (char_length(trim(name)) > 0),
  email text not null check (char_length(trim(email)) > 3 and position('@' in email) > 1),
  service text not null check (char_length(trim(service)) > 0),
  budget text not null check (char_length(trim(budget)) > 0),
  message text not null check (char_length(trim(message)) > 0),
  created_at timestamptz not null default now()
);

create index if not exists contacts_created_at_idx
  on public.contacts (created_at desc);

create table if not exists public.newsletter (
  id bigint generated always as identity primary key,
  email text not null check (char_length(trim(email)) > 3 and position('@' in email) > 1),
  created_at timestamptz not null default now()
);

create unique index if not exists newsletter_email_lower_uidx
  on public.newsletter (lower(trim(email)));

create index if not exists newsletter_created_at_idx
  on public.newsletter (created_at desc);

alter table public.contacts enable row level security;
alter table public.newsletter enable row level security;

grant usage on schema public to anon, authenticated;
grant insert on table public.contacts to anon, authenticated;
grant insert on table public.newsletter to anon, authenticated;

create policy "Allow validated public contact submissions"
  on public.contacts
  for insert
  to anon, authenticated
  with check (
    char_length(trim(name)) > 0
    and char_length(trim(email)) > 3
    and position('@' in email) > 1
    and char_length(trim(service)) > 0
    and char_length(trim(budget)) > 0
    and char_length(trim(message)) > 0
  );

create policy "Allow validated public newsletter signups"
  on public.newsletter
  for insert
  to anon, authenticated
  with check (
    char_length(trim(email)) > 3
    and position('@' in email) > 1
  );
