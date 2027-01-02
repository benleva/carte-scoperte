-- Carte jolly: una per partita, messa da sola dopo l'ultima domanda (q) di ogni partita nuova. Solo aggiunte, le altre funzioni non cambiano.
create function game.metti_jolly() returns trigger language plpgsql set search_path = '' as $$
declare f int[] := array_positions(new.deck,'fine'); n int := cardinality(f); da int; i int; j text;
begin
  if n = 0 then return new; end if;
  da := case when n > 1 then f[n-1]+1 else 1 end;
  if exists (select 1 from unnest(new.deck[da:]) x where x like 'j%') then return new; end if;
  select max(g) into i from generate_series(da, f[n]) g where new.deck[g] like 'q%';
  if i is null then return new; end if;
  select x into j from (select 'j'||g x from generate_series(1,10) g) c where not x = any(new.deck) order by random() limit 1;
  -- finite le dieci si ripetono, mai la stessa di prima
  if j is null then
    select 'j'||g||'x'||n into j from generate_series(1,10) g
      where 'j'||g is distinct from (select split_part(x,'x',1) from unnest(new.deck) with ordinality d(x,o) where x like 'j%' order by o desc limit 1)
      order by random() limit 1;
  end if;
  new.deck := new.deck[:i] || j || new.deck[i+1:];
  return new;
end $$;
revoke all on function game.metti_jolly() from public;
create trigger jolly_nuova before insert on game.rooms for each row execute function game.metti_jolly();
create trigger jolly_ancora before update of deck on game.rooms for each row when (cardinality(new.deck) > cardinality(old.deck)) execute function game.metti_jolly();
