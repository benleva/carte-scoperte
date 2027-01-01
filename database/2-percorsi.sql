-- Tre percorsi: chi si e' appena conosciuto, chi sta insieme, chi si e' lasciato.
-- Solo aggiunte: game_create resta per le pagine gia' aperte, game_open e' quella nuova.
alter table game.rooms add column kind text not null default 'nuovi' check (kind in ('nuovi','insieme','ex'));

create function public.game_open(p_nick text, p_adult boolean, p_kind text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare r game.rooms; tok text := replace(gen_random_uuid()::text||gen_random_uuid()::text,'-','');
begin
  if p_adult is not true then return '{"error":"adult"}'; end if;
  if char_length(trim(coalesce(p_nick,''))) not between 1 and 16 then return '{"error":"nick"}'; end if;
  if p_kind is null or p_kind not in ('nuovi','insieme','ex') then return '{"error":"kind"}'; end if;
  if (select count(*) from game.rooms where created_at > now()-interval '1 hour') >= 300 then return '{"error":"busy"}'; end if;
  insert into game.rooms(kind,deck) values (p_kind, case p_kind
    when 'insieme' then array['qi1','qi2','qi3','si1','si2','mi1','fine']
    when 'ex' then array['qe1','qe2','qe3','se1','se2','me1','fine']
    else array['t','esito','q1','q2','q3','s1','s2','m1','fine'] end) returning * into r;
  insert into game.players(room_id,slot,token_hash,nick) values (r.id,1,game.hash(tok),trim(p_nick));
  return jsonb_build_object('code',r.code,'token',tok);
end $$;
revoke all on function public.game_open(text, boolean, text) from public;
grant execute on function public.game_open(text, boolean, text) to anon, authenticated;

create or replace function public.game_peek(p_code text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce((select jsonb_build_object('host',(select nick from game.players where room_id=r.id and slot=1),
    'kind',r.kind,'full',(select count(*)>=2 from game.players where room_id=r.id))
    from game.rooms r where code=p_code and expires_at>now()), '{"error":"gone"}'::jsonb) $$;

create or replace function public.game_next(p_code text, p_token text, p_from int) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare w record; r game.rooms; s text;
begin
  select * into w from game.who(p_code,p_token);
  if w.room is null then return '{"error":"gone"}'; end if;
  select * into r from game.rooms where id=w.room for update;
  s := r.deck[r.step+1];
  if r.step=p_from and r.step+1 < cardinality(r.deck) and game.both(r.id,s)
     and (s !~ '^[sm][a-z]?[0-9]' or exists (select 1 from game.deals where room_id=r.id and card=s and confirmed)) then
    update game.rooms set step=step+1 where id=r.id;
  end if;
  return public.game_state(p_code,p_token);
end $$;

create or replace function public.game_state(p_code text, p_token text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare w record; r game.rooms; c text;
begin
  select * into w from game.who(p_code,p_token);
  if w.room is null then return '{"error":"gone"}'; end if;
  update game.players set last_seen=now() where room_id=w.room and slot=w.slot and last_seen < now()-interval '8 seconds';
  select * into r from game.rooms where id=w.room;
  return jsonb_build_object(
    'me', w.slot, 'kind', r.kind, 'step', r.step, 'deck', to_jsonb(r.deck), 'now', now(), 'expires_at', r.expires_at,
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
