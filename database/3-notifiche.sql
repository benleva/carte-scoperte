-- Notifiche: iscrizioni dei telefoni e chiavi. Solo aggiunte.
create table game.push (
  room_id uuid not null references game.rooms on delete cascade,
  slot smallint not null,
  endpoint text not null check (endpoint ~ '^https://([a-z0-9-]+\.)*(push\.apple\.com|fcm\.googleapis\.com|push\.services\.mozilla\.com|notify\.windows\.com)/' and length(endpoint) < 1000),
  p256dh text not null check (length(p256dh) < 200),
  auth text not null check (length(auth) < 100),
  sent_at timestamptz,
  primary key (room_id, slot)
);
create table game.push_keys (id int primary key default 1 check (id = 1), pub text not null, priv jsonb not null);
alter table game.push enable row level security;
alter table game.push_keys enable row level security;

create function public.game_push_key() returns text language sql stable security definer set search_path = ''
as $$ select pub from game.push_keys $$;

create function public.game_push_sub(p_code text, p_token text, p_endpoint text, p_p256dh text, p_auth text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare w record;
begin
  select * into w from game.who(p_code,p_token);
  if w.room is null then return '{"error":"gone"}'; end if;
  insert into game.push(room_id,slot,endpoint,p256dh,auth) values (w.room,w.slot,p_endpoint,p_p256dh,p_auth)
  on conflict (room_id,slot) do update set endpoint=excluded.endpoint, p256dh=excluded.p256dh, auth=excluded.auth, sent_at=null;
  return '{"ok":true}';
end $$;

-- il gioco non e' piu' davanti agli occhi: da adesso servono le notifiche
create function public.game_away(p_code text, p_token text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare w record;
begin
  select * into w from game.who(p_code,p_token);
  update game.players set last_seen = now() - interval '1 minute' where room_id=w.room and slot=w.slot;
  return '{"ok":true}';
end $$;

-- da qui in poi solo per la funzione che spedisce (service_role)
create function public.game_push_keys(p_pub text, p_priv jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  if p_pub is not null then insert into game.push_keys(pub,priv) values (p_pub,p_priv) on conflict do nothing; end if;
  return (select jsonb_build_object('pub',pub,'priv',priv) from game.push_keys);
end $$;

-- a chi mandare: l'altra persona, se ha chiesto gli avvisi, non sta guardando il gioco e non e' stata avvisata da poco
create function public.game_push_target(p_code text, p_token text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare w record; t game.push; n text;
begin
  select * into w from game.who(p_code,p_token);
  if w.room is null then return null; end if;
  update game.push p set sent_at=now() from game.players g
    where p.room_id=w.room and p.slot=3-w.slot and g.room_id=p.room_id and g.slot=p.slot
      and g.last_seen < now()-interval '14 seconds' and (p.sent_at is null or p.sent_at < now()-interval '15 seconds')
    returning p.* into t;
  if t.room_id is null then return null; end if;
  select nick into n from game.players where room_id=w.room and slot=w.slot;
  return jsonb_build_object('endpoint',t.endpoint,'p256dh',t.p256dh,'auth',t.auth,'nick',n);
end $$;

create function public.game_push_drop(p_endpoint text) returns void
language sql security definer set search_path = '' as $$ delete from game.push where endpoint=p_endpoint $$;

revoke all on function public.game_push_key(), public.game_push_sub(text,text,text,text,text), public.game_away(text,text),
  public.game_push_keys(text,jsonb), public.game_push_target(text,text), public.game_push_drop(text) from public, anon, authenticated;
grant execute on function public.game_push_key(), public.game_push_sub(text,text,text,text,text), public.game_away(text,text) to anon, authenticated;
grant execute on function public.game_push_keys(text,jsonb), public.game_push_target(text,text), public.game_push_drop(text) to service_role;
notify pgrst, 'reload schema';
