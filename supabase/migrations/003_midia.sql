-- Imagens enviadas pelo editor. Leitura pública; envio só com autorização gerada pelo servidor.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('midia', 'midia', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;
