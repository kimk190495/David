-- 새 Supabase 프로젝트에서 실행하세요. 기존 프로젝트의 다른 정책은 변경하지 않습니다.
begin;
create table if not exists public.kids_roles (
 user_id uuid primary key references auth.users(id) on delete cascade,
 role text not null check(role in ('admin','member'))
);
create table if not exists public.kids_weeks (
 sunday date primary key check(extract(dow from sunday)=0),
 info jsonb not null,
 revision uuid not null default gen_random_uuid()
);
create table if not exists public.kids_family (
 sunday date primary key references public.kids_weeks(sunday) on delete cascade,
 roster jsonb not null, pictures text[] not null
);
alter table public.kids_roles enable row level security;
alter table public.kids_weeks enable row level security;
alter table public.kids_family enable row level security;
revoke all on public.kids_roles,public.kids_weeks,public.kids_family from public,anon,authenticated;
grant select on public.kids_weeks to anon,authenticated;
grant select on public.kids_roles,public.kids_family to authenticated;
grant insert,update on public.kids_weeks,public.kids_family to authenticated;
drop policy if exists own_role on public.kids_roles;
create policy own_role on public.kids_roles for select to authenticated using (user_id=(select auth.uid()));
drop policy if exists read_week on public.kids_weeks;
create policy read_week on public.kids_weeks for select to anon,authenticated using(true);
drop policy if exists read_family on public.kids_family;
create policy read_family on public.kids_family for select to authenticated using(exists(select from public.kids_roles where user_id=auth.uid()));
drop policy if exists write_week on public.kids_weeks;
create policy write_week on public.kids_weeks for all to authenticated using(exists(select from public.kids_roles where user_id=auth.uid() and role='admin'));
drop policy if exists write_family on public.kids_family;
create policy write_family on public.kids_family for all to authenticated using(exists(select from public.kids_roles where user_id=auth.uid() and role='admin'));
create or replace function public.kids_save(week_date date, content jsonb, names_list jsonb, files text[], previous uuid)
returns void language plpgsql security invoker set search_path='' as $$
begin
 if not exists(select from public.kids_roles where user_id=auth.uid() and role='admin') then raise exception 'forbidden'; end if;
 if previous is null then
  insert into public.kids_weeks(sunday,info) values(week_date,content);
 else
  update public.kids_weeks set info=content,revision=gen_random_uuid() where sunday=week_date and revision=previous;
  if not found then raise exception 'stale_week'; end if;
 end if;
 insert into public.kids_family values(week_date,names_list,files)
 on conflict(sunday) do update set roster=excluded.roster,pictures=excluded.pictures;
end $$;
revoke all on function public.kids_save(date,jsonb,jsonb,text[],uuid) from public,anon;
grant execute on function public.kids_save(date,jsonb,jsonb,text[],uuid) to authenticated;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('kids-gallery','kids-gallery',false,2097152,array['image/jpeg'])
on conflict(id) do update set public=false;
drop policy if exists kids_images on storage.objects;
create policy kids_images on storage.objects for select to authenticated using(
 bucket_id='kids-gallery' and (
 exists(select from public.kids_roles where user_id=auth.uid() and role='admin')
 or exists(select from public.kids_family f where storage.objects.name=any(f.pictures))));
drop policy if exists kids_upload on storage.objects;
create policy kids_upload on storage.objects for insert to authenticated with check(
 bucket_id='kids-gallery' and exists(select from public.kids_roles where user_id=auth.uid() and role='admin'));
drop policy if exists kids_remove on storage.objects;
create policy kids_remove on storage.objects for delete to authenticated using(
 bucket_id='kids-gallery' and exists(select from public.kids_roles where user_id=auth.uid() and role='admin'));
commit;
