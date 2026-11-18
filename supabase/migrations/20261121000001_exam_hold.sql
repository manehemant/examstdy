-- Exam requests "on hold" (owner, 2026-11-21: the content agents focus on
-- UPSC, MPSC and GRE; NEW_EXAMS=off in workers/). Runs after
-- 20261120000001_content_agents.sql.
--
-- The nightly triage still checks each queued request, but a real exam stays
-- 'queued' with a reason ("on hold: ...") instead of moving to 'building', so
-- it isn't checked again every night. set_exam_build_status() now keeps the
-- reason for 'queued' as well as 'rejected' (every other status still clears
-- it). Visitors see nothing new: my_exam_requests() shows a reason only for
-- 'rejected', so a held request reads "queued" in Settings, which is true.
--
-- Reverting: run set_exam_build_status() from 20261118000004_exam_builder.sql
-- again (held requests keep their reason until their next status change).

create or replace function public.set_exam_build_status(p_id uuid, p_status text, p_pack_id text default null, p_reason text default null, p_display_name text default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v public.exam_build_requests;
  v_reason text := nullif(btrim(coalesce(p_reason, '')), '');
  v_name text := nullif(btrim(regexp_replace(coalesce(p_display_name, ''), '\s+', ' ', 'g')), '');
begin
  if p_status is null or p_status not in ('queued', 'checking', 'rejected', 'building', 'review', 'live') then
    raise exception 'invalid status' using errcode = '22023';
  end if;
  if p_status = 'live' and (p_pack_id is null or p_pack_id !~ '^[a-z0-9][a-z0-9-]{0,31}$') then
    raise exception 'live needs a pack id' using errcode = '22023';
  end if;
  if p_status = 'live' and (v_name is null or char_length(v_name) not between 2 and 80) then
    raise exception 'live needs a display name' using errcode = '22023';
  end if;
  if p_status = 'rejected' and v_reason is null then raise exception 'rejected needs a reason' using errcode = '22023'; end if;
  update public.exam_build_requests
     set status = p_status,
         pack_id = case when p_status = 'live' then p_pack_id else coalesce(p_pack_id, pack_id) end,
         live_name = case when p_status = 'live' then v_name else coalesce(v_name, live_name) end,
         reason = case when p_status in ('rejected', 'queued') then left(v_reason, 500) else null end,
         status_at = case when status is distinct from p_status then now() else status_at end,
         updated_at = now()
   where id = p_id
  returning * into v;
  if not found then raise exception 'no such request' using errcode = '22023'; end if;
  return to_jsonb(v);
end $$;

revoke execute on function public.set_exam_build_status(uuid, text, text, text, text) from public, anon, authenticated;
grant execute on function public.set_exam_build_status(uuid, text, text, text, text) to service_role;
