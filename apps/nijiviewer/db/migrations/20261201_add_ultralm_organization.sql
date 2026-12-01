-- Insert UltraLMTM organization
insert into public.organizations (id, name, channel_id) values
  ('UltraLMTM', 'ウルトラリミテム', 'UCKF1MD2q4prAsaQapJnKzuA')
on conflict (id) do update set
  name = excluded.name,
  channel_id = excluded.channel_id;
