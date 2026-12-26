-- Vídeos de depoimentos enviados pelo editor. Separado das imagens para ter limite próprio.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('videos', 'videos', true, 52428800, array['video/mp4', 'video/webm'])
on conflict (id) do nothing;
