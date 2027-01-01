-- Gioco "Ci vediamo?": tutto vive nello schema "game", separato dai dati di Ubi.
-- Il sito usa solo le funzioni public.game_*; le tabelle non sono raggiungibili da fuori.
create schema game;
revoke all on schema game from public;

create table game.rooms (
  id uuid primary key default gen_random_uuid(),
  code text not null unique default substr(replace(gen_random_uuid()::text,'-',''),1,12),
  step int not null default 0,
  deck text[] not null default array['t','esito','q1','q2','q3','s1','s2','m1','fine'],
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '7 days'
);
create index on game.rooms (expires_at);
create index on game.rooms (created_at);
create table game.players (
  room_id uuid not null references game.rooms on delete cascade,
  slot smallint not null check (slot in (1,2)),
  token_hash text not null,
  nick text not null check (char_length(nick) between 1 and 16),
  last_seen timestamptz not null default now(),
  primary key (room_id, slot)
);
create table game.answers (
  room_id uuid not null references game.rooms on delete cascade,
  card text not null,
  slot smallint not null,
  value jsonb not null,
  at timestamptz not null default now(),
  primary key (room_id, card, slot)
);
create table game.deals (
  room_id uuid not null references game.rooms on delete cascade,
  card text not null,
  kind text not null check (kind in ('ok','no')),
  body text not null default '',
  by_slot smallint not null,
  confirmed boolean not null default false,
  primary key (room_id, card)
);
alter table game.rooms enable row level security;
alter table game.players enable row level security;
alter table game.answers enable row level security;
alter table game.deals enable row level security;

create function game.hash(t text) returns text language sql immutable set search_path = ''
as $$ select encode(sha256(convert_to(t,'UTF8')),'hex') $$;

-- carte da completare per superare una tappa
create function game.cards(s text) returns text[] language sql immutable set search_path = ''
as $$ select case when s='t' then array['t1','t2','t3','t4','t5','t6']
                  when s in ('esito','fine') then array[]::text[] else array[s] end $$;

create function game.both(r uuid, s text) returns boolean language sql stable set search_path = ''
as $$ select count(*) = 2*cardinality(game.cards(s)) from game.answers
      where room_id=r and card = any(game.cards(s)) $$;

create function game.who(p_code text, p_token text, out room uuid, out slot smallint)
language sql stable set search_path = ''
as $$ select r.id, p.slot from game.rooms r join game.players p on p.room_id=r.id
      where r.code=p_code and r.expires_at>now() and p.token_hash=game.hash(p_token) $$;

create function public.game_create(p_nick text, p_adult boolean) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare r game.rooms; tok text := replace(gen_random_uuid()::text||gen_random_uuid()::text,'-','');
begin
  if p_adult is not true then return '{"error":"adult"}'; end if;
  if char_length(trim(coalesce(p_nick,''))) not between 1 and 16 then return '{"error":"nick"}'; end if;
  if (select count(*) from game.rooms where created_at > now()-interval '1 hour') >= 300 then return '{"error":"busy"}'; end if;
  insert into game.rooms default values returning * into r;
  insert into game.players(room_id,slot,token_hash,nick) values (r.id,1,game.hash(tok),trim(p_nick));
  return jsonb_build_object('code',r.code,'token',tok);
end $$;

create function public.game_join(p_code text, p_nick text, p_adult boolean) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare r game.rooms; tok text := replace(gen_random_uuid()::text||gen_random_uuid()::text,'-','');
begin
  if p_adult is not true then return '{"error":"adult"}'; end if;
  if char_length(trim(coalesce(p_nick,''))) not between 1 and 16 then return '{"error":"nick"}'; end if;
  select * into r from game.rooms where code=p_code and expires_at>now() for update;
  if r.id is null then return '{"error":"gone"}'; end if;
  if (select count(*) from game.players where room_id=r.id) >= 2 then return '{"error":"full"}'; end if;
  insert into game.players(room_id,slot,token_hash,nick) values (r.id,2,game.hash(tok),trim(p_nick));
  return jsonb_build_object('code',r.code,'token',tok);
end $$;

-- quello che serve alla pagina d'ingresso, senza rivelare altro
create function public.game_peek(p_code text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce((select jsonb_build_object('host',(select nick from game.players where room_id=r.id and slot=1),
    'full',(select count(*)>=2 from game.players where room_id=r.id))
    from game.rooms r where code=p_code and expires_at>now()), '{"error":"gone"}'::jsonb) $$;

create function public.game_state(p_code text, p_token text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare w record; r game.rooms; c text;
begin
  select * into w from game.who(p_code,p_token);
  if w.room is null then return '{"error":"gone"}'; end if;
  update game.players set last_seen=now() where room_id=w.room and slot=w.slot and last_seen < now()-interval '8 seconds';
  select * into r from game.rooms where id=w.room;
  return jsonb_build_object(
    'me', w.slot, 'step', r.step, 'deck', to_jsonb(r.deck), 'now', now(), 'expires_at', r.expires_at,
    'players', (select jsonb_object_agg(slot, jsonb_build_object('nick',nick,'online',last_seen>now()-interval '20 seconds')) from game.players where room_id=r.id),
    'done', coalesce((select jsonb_object_agg(card,s) from (select card, jsonb_agg(slot order by slot) s from game.answers where room_id=r.id group by card) q),'{}'),
    -- le risposte dell'altro escono dal server solo quando hanno risposto entrambi
    'answers', coalesce((select jsonb_object_agg(card,v) from (
        select a.card, jsonb_object_agg(a.slot,a.value) v from game.answers a
        where a.room_id=r.id and (a.slot=w.slot or game.both(r.id, case when a.card like 't%' then 't' else a.card end))
        group by a.card) q),'{}'),
    'revealed_at', coalesce((select jsonb_object_agg(card,m) from (select card,max(at) m from game.answers where room_id=r.id and card not like 't%' group by card having count(*)=2) q),'{}'),
    'deals', coalesce((select jsonb_object_agg(card,jsonb_build_object('kind',kind,'body',body,'by',by_slot,'ok',confirmed)) from game.deals where room_id=r.id),'{}'));
end $$;

create function public.game_answer(p_code text, p_token text, p_card text, p_value jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare w record; r game.rooms; s text;
begin
  select * into w from game.who(p_code,p_token);
  if w.room is null then return '{"error":"gone"}'; end if;
  select * into r from game.rooms where id=w.room for update;
  s := r.deck[r.step+1];
  if p_value is null or octet_length(p_value::text) > 1500 then return '{"error":"value"}'; end if;
  if p_card = any(game.cards(s)) and not game.both(r.id,s) then
    insert into game.answers(room_id,card,slot,value) values (r.id,p_card,w.slot,p_value)
    on conflict (room_id,card,slot) do update set value=excluded.value, at=now();
    if s='t' and game.both(r.id,'t') then update game.rooms set step=1 where id=r.id; end if;
  end if;
  return public.game_state(p_code,p_token);
end $$;

create function public.game_deal(p_code text, p_token text, p_card text, p_kind text, p_body text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare w record; r game.rooms; b text := left(trim(coalesce(p_body,'')),240);
begin
  select * into w from game.who(p_code,p_token);
  if w.room is null then return '{"error":"gone"}'; end if;
  select * into r from game.rooms where id=w.room for update;
  if p_kind in ('ok','no') and (p_kind='no' or b<>'') and p_card = r.deck[r.step+1]
     and p_card ~ '^[sm]' and game.both(r.id,p_card) then
    insert into game.deals(room_id,card,kind,body,by_slot) values (r.id,p_card,p_kind,b,w.slot)
    on conflict (room_id,card) do update set kind=excluded.kind, body=excluded.body, by_slot=excluded.by_slot
      where not game.deals.confirmed;
  end if;
  return public.game_state(p_code,p_token);
end $$;

-- conferma solo l'accordo proposto dall'altro, e solo se e' ancora quello letto sullo schermo
create function public.game_confirm(p_code text, p_token text, p_card text, p_kind text, p_body text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare w record;
begin
  select * into w from game.who(p_code,p_token);
  if w.room is null then return '{"error":"gone"}'; end if;
  update game.deals set confirmed=true
    where room_id=w.room and card=p_card and by_slot<>w.slot and kind=p_kind and body=p_body;
  return public.game_state(p_code,p_token);
end $$;

create function public.game_next(p_code text, p_token text, p_from int) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare w record; r game.rooms; s text;
begin
  select * into w from game.who(p_code,p_token);
  if w.room is null then return '{"error":"gone"}'; end if;
  select * into r from game.rooms where id=w.room for update;
  s := r.deck[r.step+1];
  if r.step=p_from and r.step+1 < cardinality(r.deck) and game.both(r.id,s)
     and (s !~ '^[sm][0-9]' or exists (select 1 from game.deals where room_id=r.id and card=s and confirmed)) then
    update game.rooms set step=step+1 where id=r.id;
  end if;
  return public.game_state(p_code,p_token);
end $$;

create function public.game_delete(p_code text, p_token text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare w record;
begin
  select * into w from game.who(p_code,p_token);
  if w.room is not null then delete from game.rooms where id=w.room; end if;
  return '{"ok":true}';
end $$;

do $$ declare f regprocedure; begin
  for f in select p.oid::regprocedure from pg_catalog.pg_proc p
    where p.pronamespace='public'::regnamespace and p.proname in
    ('game_create','game_join','game_peek','game_state','game_answer','game_deal','game_confirm','game_next','game_delete') loop
    execute format('revoke all on function %s from public', f);
    execute format('grant execute on function %s to anon, authenticated', f);
  end loop;
  revoke all on all functions in schema game from public;
end $$;
select cron.schedule('game-pulizia','23 * * * *','delete from game.rooms where expires_at < now()');
