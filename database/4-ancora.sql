-- Giocare ancora nella stessa stanza: uno propone, l'altro accetta o rifiuta; ognuno puo' fermarsi quando vuole. Solo aggiunte.
create table game.games (kind text not null, n int not null, cards text[] not null, primary key (kind, n));
alter table game.games enable row level security;
insert into game.games values
  ('nuovi',1,array['q1','q2','q3','s1','s2','m1']), ('nuovi',2,array['q4','q5','q6','s3','s4','m2']), ('nuovi',3,array['q7','q8','q9','s5','s6','m3']),
  ('insieme',1,array['qi1','qi2','qi3','si1','si2','mi1']), ('insieme',2,array['qi4','qi5','qi6','si3','si4','mi2']), ('insieme',3,array['qi7','qi8','qi9','si5','si6','mi3']),
  ('ex',1,array['qe1','qe2','qe3','se1','se2','me1']), ('ex',2,array['qe4','qe5','qe6','se3','se4','me2']), ('ex',3,array['qe7','qe8','qe9','se5','se6','me3']);
-- {"n":2,"by":1} proposta in attesa; {"no":2} ha detto di no il giocatore 2; {"stop":1} si e' fermato il giocatore 1
alter table game.rooms add column again jsonb;

-- le carte della prossima partita: 2 e 3 una volta sola, 4 = a sorpresa, sei carte gia' viste (mai quelle dell'ultima partita) con un nome nuovo, es. q4x5
create function game.draw(r game.rooms, g int) returns text[] language plpgsql volatile set search_path = '' as $$
declare c text[]; f int[]; u text[]; giro text;
begin
  if g in (2,3) then
    select cards into c from game.games where kind=r.kind and n=g;
    return case when r.deck && c then null else c end;
  end if;
  if g is distinct from 4 or cardinality(r.deck) > 1500
     or (select count(*) from game.games where kind=r.kind and n in (2,3) and r.deck && cards) < 2 then return null; end if;
  f := array_positions(r.deck,'fine'); giro := 'x'||(cardinality(f)+1);
  select array_agg(split_part(x,'x',1)) into u from unnest(r.deck[f[cardinality(f)-1]+1:]) x;
  with p as (select x, left(x,1) t, row_number() over (partition by left(x,1) order by random()) i
             from game.games gg, unnest(gg.cards) x where gg.kind=r.kind and not x = any(u) and not (gg.n=1 and left(x,1)='m'))
  select array_agg(x||giro order by strpos('qsm',t), i) into c from p where i <= case t when 'q' then 3 when 's' then 2 else 1 end;
  return c;
end $$;

create function public.game_again(p_code text, p_token text, p_from int, p_game int) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare w record; r game.rooms;
begin
  select * into w from game.who(p_code,p_token);
  if w.room is null then return '{"error":"gone"}'; end if;
  select * into r from game.rooms where id=w.room for update;
  if r.step=p_from and r.step+1=cardinality(r.deck) and game.draw(r,p_game) is not null
     and (r.again->>'n' is null or (r.again->>'by')::int = w.slot)
     and (select count(*) from game.players where room_id=r.id)=2 then
    update game.rooms set again=jsonb_build_object('n',p_game,'by',w.slot), expires_at=now()+interval '7 days' where id=r.id;
  end if;
  return public.game_state(p_code,p_token);
end $$;

-- si: solo l'altra persona, e solo per la partita letta sullo schermo. no: l'altra persona rifiuta, oppure chi ha proposto ritira.
create function public.game_reply(p_code text, p_token text, p_from int, p_game int, p_yes boolean) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare w record; r game.rooms; mia boolean;
begin
  select * into w from game.who(p_code,p_token);
  if w.room is null then return '{"error":"gone"}'; end if;
  select * into r from game.rooms where id=w.room for update;
  if r.step=p_from and (r.again->>'n')::int = p_game then
    mia := (r.again->>'by')::int = w.slot;
    if p_yes and not mia then
      update game.rooms set deck=r.deck||game.draw(r,p_game)||array['fine'], step=r.step+1, again=null, expires_at=now()+interval '7 days' where id=r.id;
    elsif p_yes is false then
      update game.rooms set again=case when mia then null else jsonb_build_object('no',w.slot) end where id=r.id;
    end if;
  end if;
  return public.game_state(p_code,p_token);
end $$;

-- fermarsi a meta': la partita in corso si chiude per entrambi, le risposte non scoperte restano segrete
create function public.game_stop(p_code text, p_token text, p_from int) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare w record; r game.rooms;
begin
  select * into w from game.who(p_code,p_token);
  if w.room is null then return '{"error":"gone"}'; end if;
  select * into r from game.rooms where id=w.room for update;
  if r.step=p_from and r.deck[r.step+1]<>'fine' then
    update game.rooms set step=array_position(r.deck,'fine',r.step+1)-1, again=jsonb_build_object('stop',w.slot) where id=r.id;
  end if;
  return public.game_state(p_code,p_token);
end $$;

-- come prima, piu' "again"
create or replace function public.game_state(p_code text, p_token text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare w record; r game.rooms; c text;
begin
  select * into w from game.who(p_code,p_token);
  if w.room is null then return '{"error":"gone"}'; end if;
  update game.players set last_seen=now() where room_id=w.room and slot=w.slot and last_seen < now()-interval '8 seconds';
  select * into r from game.rooms where id=w.room;
  return jsonb_build_object(
    'me', w.slot, 'again', r.again, 'kind', r.kind, 'step', r.step, 'deck', to_jsonb(r.deck), 'now', now(), 'expires_at', r.expires_at,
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
revoke all on function game.draw(game.rooms,int) from public;
revoke all on function public.game_again(text,text,int,int), public.game_reply(text,text,int,int,boolean), public.game_stop(text,text,int) from public, anon, authenticated;
grant execute on function public.game_again(text,text,int,int), public.game_reply(text,text,int,int,boolean), public.game_stop(text,text,int) to anon, authenticated;
notify pgrst, 'reload schema';
