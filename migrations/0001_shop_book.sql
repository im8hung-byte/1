create table if not exists shop_book (
  id integer primary key,
  version integer not null,
  body jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists shop_session (
  token text primary key,
  user_id text not null,
  until timestamptz not null
);
