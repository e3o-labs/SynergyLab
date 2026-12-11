-- GENERATED FILE — do not edit. Source: docs/specs/rls-update-2026-01-28.sql
-- Edit the source file, then run: node scripts/ops/sync-local-migrations.mjs

-- RLS policy update for Access Control v1.0
-- Apply in Supabase SQL Editor (Role: postgres)

begin;

-- Helper function for team membership checks
create or replace function public.is_team_member(team_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.team_members tm
    where tm.user_id = auth.uid()
      and tm.team_id = is_team_member.team_id
      and tm.is_active = true
  );
$$;

-- Update team visibility (select)
drop policy if exists "teams_select_authenticated" on public.teams;
create policy "teams_select_authenticated"
on public.teams for select to authenticated
using (public.is_manager() or public.is_team_member(id));

drop policy if exists "team_members_select_authenticated" on public.team_members;
create policy "team_members_select_authenticated"
on public.team_members for select to authenticated
using (public.is_manager() or public.is_team_member(team_id));

-- Restrict score visibility to owner or manager
drop policy if exists "matrix_scores_select_authenticated" on public.matrix_scores;
create policy "matrix_scores_select_authenticated"
on public.matrix_scores for select to authenticated
using (user_id = auth.uid() or public.is_manager());

drop policy if exists "matrix_score_history_select_authenticated" on public.matrix_score_history;
create policy "matrix_score_history_select_authenticated"
on public.matrix_score_history for select to authenticated
using (user_id = auth.uid() or public.is_manager());

-- Allow users to write their own matrix scores
drop policy if exists "matrix_scores_insert_own" on public.matrix_scores;
create policy "matrix_scores_insert_own"
on public.matrix_scores for insert to authenticated
with check (user_id = auth.uid());

drop policy if exists "matrix_scores_update_own" on public.matrix_scores;
create policy "matrix_scores_update_own"
on public.matrix_scores for update to authenticated
using (user_id = auth.uid())
with check (user_id = auth.uid());

-- Restrict team synergy visibility to team members or manager
drop policy if exists "team_synergy_scores_select_authenticated" on public.team_synergy_scores;
create policy "team_synergy_scores_select_authenticated"
on public.team_synergy_scores for select to authenticated
using (public.is_manager() or public.is_team_member(team_id));

drop policy if exists "team_synergy_history_select_authenticated" on public.team_synergy_history;
create policy "team_synergy_history_select_authenticated"
on public.team_synergy_history for select to authenticated
using (public.is_manager() or public.is_team_member(team_id));

-- Remove manager write access for calculated tables (service role only)
drop policy if exists "matrix_scores_write_manager" on public.matrix_scores;
drop policy if exists "matrix_scores_update_manager" on public.matrix_scores;
drop policy if exists "matrix_score_history_insert_manager" on public.matrix_score_history;
drop policy if exists "team_synergy_scores_write_manager" on public.team_synergy_scores;
drop policy if exists "team_synergy_scores_update_manager" on public.team_synergy_scores;
drop policy if exists "team_synergy_history_insert_manager" on public.team_synergy_history;

commit;
