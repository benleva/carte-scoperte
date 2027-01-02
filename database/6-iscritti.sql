-- Iscrizione facoltativa dei giocatori, separata dagli utenti di Ubi. Solo aggiunte.
-- Si entra con un codice a 6 cifre mandato per email: nessuna password. Di codici e chiavi si conserva solo l'impronta.
create table game.members (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  nick text not null check (char_length(nick) between 1 and 16),
  adult_at timestamptz not null default now(),   -- quando ha dichiarato di avere almeno 18 anni
  privacy text not null,                         -- versione dell'informativa mostrata
  news_at timestamptz,                           -- consenso alle novita': vuoto = no
  admin boolean not null default false,
  created_at timestamptz not null default now(),
  last_seen timestamptz not null default now()
);
create table game.member_codes (
  email text primary key, code_hash text not null, tries int not null default 0, at timestamptz not null default now()
);
create table game.member_sends (email_hash text not null, ip_hash text not null, at timestamptz not null default now()); -- solo per i limiti, un giorno
create index on game.member_sends (at);
create table game.member_sessions (
  token_hash text primary key, member_id uuid not null references game.members on delete cascade, last_seen timestamptz not null default now()
);
create index on game.member_sessions (member_id);
alter table game.players add column member_id uuid references game.members on delete set null;
create index on game.players (member_id) where member_id is not null;
-- Scenari riservati agli iscritti. I testi NON stanno nel repository, che e' pubblico. active=false: non ancora in gioco.
create table game.extra (
  id text primary key check (id ~ '^sc[0-9]{3}c$'),
  kind text check (kind in ('nuovi','insieme','ex')),  -- vuoto = per tutti
  grp text not null, title text not null, q text not null, o text[] not null check (cardinality(o)=4),
  swap boolean not null default false, active boolean not null default false
);
alter table game.members enable row level security;
alter table game.member_codes enable row level security;
alter table game.member_sends enable row level security;
alter table game.member_sessions enable row level security;
alter table game.extra enable row level security;

create function game.member(t text) returns uuid language sql stable set search_path = ''
as $$ select member_id from game.member_sessions where token_hash=game.hash(t) and last_seen > now()-interval '1 year' $$;

-- come prima, e in piu' un iscritto apre le sue stanze da ogni telefono con la chiave dell'iscrizione
create or replace function game.who(p_code text, p_token text, out room uuid, out slot smallint)
language sql stable set search_path = ''
as $$ select r.id, p.slot from game.rooms r join game.players p on p.room_id=r.id
      where r.code=p_code and r.expires_at>now() and (p.token_hash=game.hash(p_token) or p.member_id=game.member(p_token)) limit 1 $$;

-- solo per la funzione che spedisce l'email (service_role): prepara il codice e applica i limiti
create function public.game_member_code(p_email text, p_ip text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare e text := lower(trim(coalesce(p_email,''))); c text; h text; i text := game.hash('ip:'||coalesce(p_ip,''));
begin
  if length(e) > 254 or e !~ '^[a-z0-9._%+''-]+@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$' then return '{"error":"email"}'; end if;
  perform pg_advisory_xact_lock(7340021);
  h := game.hash('e:'||e);
  delete from game.member_sends where at < now()-interval '1 day';
  if exists (select 1 from game.member_sends where email_hash=h and at > now()-interval '50 seconds') then return '{"error":"wait"}'; end if;
  if (select count(*) from game.member_sends where email_hash=h and at > now()-interval '1 hour') >= 5
     or (select count(*) from game.member_sends where ip_hash=i and at > now()-interval '1 hour') >= 10
     or (select count(*) from game.member_sends) >= 120 then return '{"error":"busy"}'; end if;
  c := lpad(((('x'||substr(replace(gen_random_uuid()::text,'-',''),1,8))::bit(32)::bigint) % 1000000)::text, 6, '0');
  insert into game.member_sends(email_hash,ip_hash) values (h,i);
  insert into game.member_codes(email,code_hash) values (e, game.hash(e||':'||c))
    on conflict (email) do update set code_hash=excluded.code_hash, tries=0, at=now();
  return jsonb_build_object('code',c,'email',e);
end $$;

-- codice giusto: chi e' gia' iscritto entra, chi e' nuovo completa prima soprannome, eta' e consensi
create function public.game_member_enter(p_email text, p_code text, p_nick text, p_adult boolean, p_news boolean, p_privacy text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare e text := lower(trim(coalesce(p_email,''))); k game.member_codes; m game.members; n text := trim(coalesce(p_nick,''));
  tok text := replace(gen_random_uuid()::text||gen_random_uuid()::text,'-','');
begin
  select * into k from game.member_codes where email=e for update;
  if k.email is null or k.at < now()-interval '20 minutes' or k.tries >= 5 then return '{"error":"expired"}'; end if;
  if k.code_hash <> game.hash(e||':'||coalesce(p_code,'')) then
    update game.member_codes set tries=tries+1 where email=e;
    return '{"error":"code"}';
  end if;
  select * into m from game.members where email=e;
  if m.id is null then
    if p_nick is null then return '{"nuovo":true}'; end if;
    if char_length(n) not between 1 and 16 then return '{"error":"nick"}'; end if;
    if p_adult is not true then return '{"error":"adult"}'; end if;
    if coalesce(p_privacy,'') !~ '^[0-9-]{10}$' then return '{"error":"privacy"}'; end if;
    insert into game.members(email,nick,privacy,news_at) values (e,n,p_privacy,case when p_news then now() end) returning * into m;
  end if;
  delete from game.member_codes where email=e;
  insert into game.member_sessions(token_hash,member_id) values (game.hash(tok),m.id);
  return jsonb_build_object('token',tok);
end $$;

-- i dati di chi e' iscritto; intanto collega all'iscrizione le stanze aperte su questo telefono: p_rooms = [["codice","chiave"],...]
create function public.game_member_sync(p_member text, p_rooms jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare m game.members; x jsonb; w record;
begin
  select * into m from game.members where id=game.member(p_member);
  if m.id is null then return '{"error":"session"}'; end if;
  update game.members set last_seen=now() where id=m.id and last_seen < now()-interval '1 hour';
  update game.member_sessions set last_seen=now() where token_hash=game.hash(p_member) and last_seen < now()-interval '1 hour';
  if jsonb_typeof(p_rooms)='array' and jsonb_array_length(p_rooms) <= 60 then
    for x in select value from jsonb_array_elements(p_rooms) loop
      select * into w from game.who(x->>0, x->>1);
      -- una persona non puo' essere tutti e due i giocatori
      update game.players p set member_id=m.id where p.room_id=w.room and p.slot=w.slot and p.member_id is null
        and not exists (select 1 from game.players a where a.room_id=p.room_id and a.member_id=m.id);
    end loop;
  end if;
  return jsonb_build_object('nick',m.nick,'email',m.email,'news',m.news_at is not null,'admin',m.admin,
    'rooms',(select coalesce(jsonb_agg(r.code order by r.created_at),'[]') from game.players p join game.rooms r on r.id=p.room_id where p.member_id=m.id and r.expires_at>now()));
end $$;

create function public.game_member_news(p_member text, p_on boolean) returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  update game.members set news_at = case when p_on then coalesce(news_at,now()) end where id=game.member(p_member);
  return case when found then '{"ok":true}' else '{"error":"session"}' end::jsonb;
end $$;
create function public.game_member_out(p_member text) returns jsonb
language sql security definer set search_path = '' as $$ delete from game.member_sessions where token_hash=game.hash(p_member); select '{"ok":true}'::jsonb $$;
create function public.game_member_delete(p_member text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare e text;
begin
  delete from game.members where id=game.member(p_member) returning email into e;
  if e is null then return '{"error":"session"}'; end if;
  delete from game.member_codes where email=e;
  return '{"ok":true}';
end $$;
-- elenco per chi gestisce il gioco
create function public.game_member_list(p_member text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select case when exists (select 1 from game.members where id=game.member(p_member) and admin)
    then (select coalesce(jsonb_agg(jsonb_build_object('nick',nick,'email',email,'at',created_at,'news',news_at is not null) order by created_at desc),'[]') from game.members)
    else '{"error":"session"}'::jsonb end $$;

-- ---- i 100 scenari ----
create function public.game_extra() returns jsonb language sql stable security definer set search_path = ''
as $$ select jsonb_build_object('on', (select count(*) from game.extra where active and kind is null) >= 6) $$;

-- i testi delle sole carte gia' distribuite in questa stanza
create function public.game_cards(p_code text, p_token text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_object_agg(e.id, jsonb_build_object('g',e.grp,'t',e.title,'q',e.q,'o',to_jsonb(e.o),'s',e.swap)),'{}')
  from game.who(p_code,p_token) w join game.rooms r on r.id=w.room join game.extra e
    on e.id in (select split_part(x,'x',1) from unnest(r.deck) x) $$;

-- come prima, piu' la partita 5: sei scenari per iscritti, due del percorso e quattro per tutti; prima quelli mai visti nella stanza
create or replace function game.draw(r game.rooms, g int) returns text[] language plpgsql volatile set search_path = '' as $$
declare c text[]; f int[]; u text[]; giro text;
begin
  if g in (2,3) then
    select cards into c from game.games where kind=r.kind and n=g;
    return case when r.deck && c then null else c end;
  end if;
  f := array_positions(r.deck,'fine'); giro := 'x'||(cardinality(f)+1);
  if g = 5 then
    if cardinality(r.deck) > 1500 then return null; end if;
    select array_agg(split_part(x,'x',1)) into u from unnest(r.deck) x;
    with p as (select id, kind, id=any(u) v, row_number() over (partition by kind order by id=any(u), random()) i
               from game.extra where active and (kind is null or kind=r.kind))
    select array_agg(id||case when v then giro else '' end order by kind is not null, i) into c
      from p where i <= case when kind is null then 4 else 2 end;
    return case when cardinality(c)=6 then c end;
  end if;
  if g is distinct from 4 or cardinality(r.deck) > 1500
     or (select count(*) from game.games where kind=r.kind and n in (2,3) and r.deck && cards) < 2 then return null; end if;
  select array_agg(split_part(x,'x',1)) into u from unnest(r.deck[f[cardinality(f)-1]+1:]) x;
  with p as (select x, left(x,1) t, row_number() over (partition by left(x,1) order by random()) i
             from game.games gg, unnest(gg.cards) x where gg.kind=r.kind and not x = any(u) and not (gg.n=1 and left(x,1)='m'))
  select array_agg(x||giro order by strpos('qsm',t), i) into c from p where i <= case t when 'q' then 3 when 's' then 2 else 1 end;
  return c;
end $$;

-- come prima; per la partita 5 chi propone deve essere iscritto
create or replace function public.game_again(p_code text, p_token text, p_from int, p_game int) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare w record; r game.rooms;
begin
  select * into w from game.who(p_code,p_token);
  if w.room is null then return '{"error":"gone"}'; end if;
  select * into r from game.rooms where id=w.room for update;
  if p_game=5 and not exists (select 1 from game.players where room_id=r.id and slot=w.slot and member_id is not null) then return '{"error":"member"}'; end if;
  if r.step=p_from and r.step+1=cardinality(r.deck) and game.draw(r,p_game) is not null
     and (r.again->>'n' is null or (r.again->>'by')::int = w.slot)
     and (select count(*) from game.players where room_id=r.id)=2 then
    update game.rooms set again=jsonb_build_object('n',p_game,'by',w.slot), expires_at=now()+interval '7 days' where id=r.id;
  end if;
  return public.game_state(p_code,p_token);
end $$;

-- come prima; la partita 5 parte solo se sono iscritti tutti e due
create or replace function public.game_reply(p_code text, p_token text, p_from int, p_game int, p_yes boolean) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare w record; r game.rooms; mia boolean; c text[];
begin
  select * into w from game.who(p_code,p_token);
  if w.room is null then return '{"error":"gone"}'; end if;
  select * into r from game.rooms where id=w.room for update;
  if r.step=p_from and (r.again->>'n')::int = p_game then
    mia := (r.again->>'by')::int = w.slot;
    if p_yes and not mia then
      if p_game=5 and not exists (select 1 from game.players where room_id=r.id and slot=w.slot and member_id is not null) then return '{"error":"member"}'; end if;
      c := game.draw(r,p_game);
      if c is null or (p_game=5 and (select count(member_id) from game.players where room_id=r.id) < 2) then
        update game.rooms set again=null where id=r.id; -- chi proponeva non e' piu' iscritto, o gli scenari sono spenti
      else
        update game.rooms set deck=r.deck||c||array['fine'], step=r.step+1, again=null, expires_at=now()+interval '7 days' where id=r.id;
      end if;
    elsif p_yes is false then
      update game.rooms set again=case when mia then null else jsonb_build_object('no',w.slot) end where id=r.id;
    end if;
  end if;
  return public.game_state(p_code,p_token);
end $$;

revoke all on function game.member(text), game.who(text,text), game.draw(game.rooms,int) from public;
revoke all on function public.game_member_code(text,text), public.game_member_enter(text,text,text,boolean,boolean,text), public.game_member_sync(text,jsonb),
  public.game_member_news(text,boolean), public.game_member_out(text), public.game_member_delete(text), public.game_member_list(text),
  public.game_extra(), public.game_cards(text,text) from public, anon, authenticated;
grant execute on function public.game_member_code(text,text) to service_role;
grant execute on function public.game_member_enter(text,text,text,boolean,boolean,text), public.game_member_sync(text,jsonb), public.game_member_news(text,boolean),
  public.game_member_out(text), public.game_member_delete(text), public.game_member_list(text), public.game_extra(), public.game_cards(text,text) to anon, authenticated;
-- pulizia: codici dopo un giorno, iscritti che non entrano da 24 mesi
select cron.schedule('game-iscritti','41 3 * * *',$$delete from game.member_codes where at < now()-interval '1 day'; delete from game.member_sends where at < now()-interval '1 day'; delete from game.member_sessions where last_seen < now()-interval '1 year'; delete from game.members where last_seen < now()-interval '24 months'$$);
notify pgrst, 'reload schema';
