-- Applied to production on 14 Dec 2026 (migration name rra_newsletter_contacts_view).
-- Andy, 14 Dec 2026: one master newsletter list, kept up to date as new people join.
-- v_rra_newsletter_contacts = everyone the Academy may email a newsletter to (existing
-- relationship under the Spam Act), one row per address, with opt-outs, children's own
-- addresses (under 16), staff/test addresses removed. v_rra_newsletter_optouts = everyone who
-- must NOT be emailed. Admin-only: not exposed to anon/authenticated.
-- Synced daily to the private Google Sheet "RRA Newsletter Master List (PRIVATE)" in the
-- rracademyaustralia@gmail.com account (see .claude/skills/rra-members/SKILL.md).

CREATE OR REPLACE VIEW public.v_rra_newsletter_optouts WITH (security_invoker = true) AS
SELECT DISTINCT rra_email_key(e) AS email, src AS reason FROM (
    SELECT unnest(array[email, parent1_email, parent2_email, second_email]) e, 'asked to be removed' src FROM applications WHERE archived_reason ILIKE '%unsubscrib%'
    UNION ALL SELECT parent_email, 'declined marketing' FROM mickleham_junior_registrations WHERE accept_marketing IS FALSE
    UNION ALL SELECT parent_email, 'declined marketing' FROM hallam_junior_registrations WHERE accept_marketing IS FALSE
    UNION ALL SELECT parent_email, 'declined marketing' FROM williamstown_junior_registrations WHERE accept_marketing IS FALSE
    UNION ALL SELECT email, 'declined marketing' FROM lower_plenty_junior_royals_day_registrations WHERE marketing_opt_in IS FALSE
    UNION ALL SELECT email, 'declined marketing' FROM invitation_list_registrations WHERE marketing_opt_in IS FALSE
    UNION ALL SELECT respondent_email, 'no contact (feedback survey)' FROM program_feedback WHERE consent_contact IS FALSE
    UNION ALL SELECT guardian1_email, 'no contact (India Tour form)' FROM india_tour_2026_eoi WHERE consent_contact IS FALSE
    UNION ALL SELECT email, 'declined emails (HPC Info Night)' FROM hpc_info_night_registrations WHERE consent_emails IS FALSE
    UNION ALL SELECT email, 'unsubscribed' FROM newsletter_subscribers WHERE unsubscribed_at IS NOT NULL
) x WHERE rra_email_key(e) IS NOT NULL;

CREATE OR REPLACE VIEW public.v_rra_newsletter_contacts WITH (security_invoker = true) AS
WITH
parent_emails AS (SELECT rra_email_key(e) k FROM (
    SELECT unnest(array[parent1_email,parent2_email]) e FROM applications
    UNION ALL SELECT unnest(array[parent_email,parent2_email]) FROM crm_leads
    UNION ALL SELECT unnest(array[parent1_email,parent2_email,email]) FROM official_cohort_2026
    UNION ALL SELECT unnest(array[parent1_email,parent2_email]) FROM power_game_applications
    UNION ALL SELECT unnest(array[parent_email,parent2_email,parent3_email]) FROM elite_program_2026_roster
    UNION ALL SELECT parent_email FROM performance_squads_registrations
    UNION ALL SELECT unnest(array[guardian1_email,guardian2_email]) FROM india_tour_2026_eoi) x WHERE rra_email_key(e) IS NOT NULL),
child_own AS (SELECT rra_email_key(e) k, a age, rra_email_key(p) pk, fn, ln FROM (
    SELECT email e, age a, parent1_email p, first_name fn, last_name ln FROM applications WHERE age < 18 AND parent1_email IS NOT NULL
    UNION ALL SELECT email, age, parent_email, first_name, last_name FROM crm_leads WHERE age < 18 AND parent_email IS NOT NULL
    UNION ALL SELECT player_email, age, coalesce(parent1_email, email), first_name, last_name FROM official_cohort_2026 WHERE age < 18
    UNION ALL SELECT player_email, player_age, guardian1_email, split_part(player_name,' ',1), regexp_replace(player_name,'^\S+\s*','') FROM india_tour_2026_eoi WHERE player_age < 18
    UNION ALL SELECT email, age, parent1_email, split_part(player_name,' ',1), regexp_replace(player_name,'^\S+\s*','') FROM power_game_applications WHERE age < 18 AND parent1_email IS NOT NULL
    UNION ALL SELECT email, age, parent_email, split_part(player_name,' ',1), regexp_replace(player_name,'^\S+\s*','') FROM elite_program_2026_roster WHERE age < 18 AND parent_email IS NOT NULL
    UNION ALL SELECT email, extract(year FROM age(current_date, dob))::int, parent_email, first_name, last_name FROM performance_squads_registrations WHERE dob > current_date - interval '18 years' AND parent_email IS NOT NULL
  ) x WHERE rra_email_key(e) IS NOT NULL AND rra_email_key(e) IS DISTINCT FROM rra_email_key(p)
        AND rra_email_key(e) NOT IN (SELECT k FROM parent_emails)),
mp AS (
  SELECT m.id, m.full_name, m.parent_name, m.primary_email, m.emails,
    coalesce(extract(year FROM age(current_date, m.dob))::int, m.age + extract(year FROM age(current_date, m.last_seen::date))::int) cur_age,
    CASE WHEN bool_or(pp.status IN ('paid','scholarship')) THEN 'Paid program' WHEN bool_or(pp.status IN ('unpaid','waitlist','registered')) THEN 'Registered' ELSE 'Enquiry' END rel,
    (array_agg(initcap(replace(replace(pp.program,'_12week',''),'_',' ')) ORDER BY pp.registered_at DESC NULLS LAST))[1] prog,
    (array_agg(pp.centre ORDER BY pp.registered_at DESC NULLS LAST) FILTER (WHERE pp.centre IS NOT NULL))[1] centre,
    max(pp.registered_at) last_at
  FROM rra_players_master m JOIN rra_program_participation pp ON pp.player_id = m.id
  WHERE NOT coalesce(m.is_test,false) GROUP BY m.id),
cand AS (
  SELECT rra_email_key(primary_email) k, 1 pri, 'Player list' grp,
         CASE WHEN coalesce(cur_age,0) >= 18 THEN full_name ELSE parent_name END contact, full_name child, rel, prog, centre,
         CASE WHEN coalesce(cur_age,0) >= 18 THEN 'Player (18+)' ELSE 'Parent/guardian' END role, last_at
  FROM mp WHERE primary_email IS NOT NULL
  UNION ALL
  SELECT rra_email_key(kv.value), 2, 'Second parent', coalesce(s.payload->>replace(kv.key,'email','name'), s.payload->>'parent2_name'),
         mp.full_name, mp.rel, mp.prog, mp.centre, 'Parent/guardian', s.submitted_at
  FROM rra_player_submissions s JOIN mp ON mp.id = s.player_id, jsonb_each_text(s.payload) kv
  WHERE kv.key IN ('parent_email','parent1_email','parent2_email','parent3_email','guardian1_email','guardian2_email') AND coalesce(mp.cur_age,0) < 18
  UNION ALL
  SELECT c.k, 3, 'Player 16-17 (parent also receives)', concat_ws(' ', c.fn, c.ln), concat_ws(' ', c.fn, c.ln), 'Enquiry', NULL, NULL, 'Player (16-17)', NULL
  FROM child_own c WHERE c.age BETWEEN 16 AND 17
  UNION ALL
  SELECT rra_email_key(e), 4, 'Earlier enquiry/applicant', cn, ch, 'Enquiry', pg, NULL, rl, at FROM (
    SELECT unnest(array[parent1_email, parent2_email, CASE WHEN coalesce(age,18) >= 18 OR parent1_email IS NULL THEN email END]) e,
           unnest(array[parent1_name, parent2_name, concat_ws(' ', first_name, last_name)]) cn, concat_ws(' ', first_name, last_name) ch, 'Elite application' pg,
           unnest(array['Parent/guardian','Parent/guardian', CASE WHEN coalesce(age,18) >= 18 THEN 'Player (18+)' ELSE 'Parent/guardian' END]) rl, created_at at
      FROM applications WHERE NOT coalesce(is_test,false)
    UNION ALL SELECT unnest(array[parent_email, parent2_email, CASE WHEN coalesce(age,18) >= 18 OR parent_email IS NULL THEN email END]),
           unnest(array[parent_name, parent2_name, full_name]), full_name, 'Enquiry',
           unnest(array['Parent/guardian','Parent/guardian', CASE WHEN coalesce(age,18) >= 18 THEN 'Player (18+)' ELSE 'Parent/guardian' END]), created_at FROM crm_leads
    UNION ALL SELECT unnest(array[parent1_email, parent2_email, email, CASE WHEN coalesce(age,18) >= 18 THEN player_email END]),
           unnest(array[parent1_name, parent2_name, parent_name, player_name]), player_name, 'Elite application',
           unnest(array['Parent/guardian','Parent/guardian','Parent/guardian','Player (18+)']), created_at FROM official_cohort_2026
    UNION ALL SELECT email, parent_name, player_name, 'Elite information session', 'Parent/guardian', created_at FROM rsvp_responses
    UNION ALL SELECT email, name, NULL, 'Program interest', 'Parent/guardian', created_at FROM upcoming_program_interest
    UNION ALL SELECT email, name, NULL, 'General enquiry', 'Parent/guardian', created_at FROM general_enquiries
    UNION ALL SELECT unnest(array[guardian1_email, guardian2_email, CASE WHEN player_age >= 18 THEN player_email END]), unnest(array[guardian1_name, guardian2_name, player_name]),
           player_name, 'India Tour interest', unnest(array['Parent/guardian','Parent/guardian','Player (18+)']), created_at FROM india_tour_2026_eoi WHERE consent_contact IS NOT FALSE
    UNION ALL SELECT email, parent_name, player_name, 'HPC Info Night', 'Parent/guardian', created_at FROM hpc_info_night_registrations WHERE consent_emails IS TRUE
    UNION ALL SELECT email, contact_name, concat_ws(' ', player_first_name, player_last_name), 'Invitation list', 'Parent/guardian', created_at FROM invitation_list_registrations WHERE marketing_opt_in IS TRUE
    UNION ALL SELECT customer_email, customer_name, NULL, 'Program payment', 'Parent/guardian', created_at FROM program_registrations
    UNION ALL SELECT parent_email, parent_name, player_name, 'Holiday Program', 'Parent/guardian', created_at FROM junior_royals_sept_holidays_registrations
    UNION ALL SELECT email, first_name, NULL, 'Newsletter sign-up', 'Parent/guardian', created_at FROM newsletter_subscribers WHERE unsubscribed_at IS NULL
  ) x),
clean AS (
  SELECT * FROM cand
  WHERE k IS NOT NULL AND k ~ '^[^@\s,;]+@[^@\s,;]+\.[a-z]{2,}$'
    AND k NOT IN (SELECT email FROM v_rra_newsletter_optouts)
    AND k NOT IN (SELECT k FROM child_own WHERE coalesce(age,0) < 16)
    AND k NOT IN (SELECT k FROM child_own WHERE age BETWEEN 16 AND 17 AND (pk IS NULL OR pk IN (SELECT email FROM v_rra_newsletter_optouts)))
    AND k !~ '(rramelbourne\.com|whitewallsport|rradna\.app|@example\.|^test|test@)'
    AND k !~ '@(gmail|hotmail|yahoo|outlook|icloud)\.(co|con|cm|om|comm)$'),
best AS (SELECT DISTINCT ON (k) * FROM clean ORDER BY k, pri, contact NULLS LAST),
kids AS (SELECT k, string_agg(DISTINCT initcap(split_part(btrim(child),' ',1)), ' & ') FILTER (WHERE nullif(btrim(child),'') IS NOT NULL) kids,
                max(last_at) last_at FROM clean GROUP BY k)
SELECT b.k AS email,
       initcap(split_part(btrim(coalesce(b.contact,'')),' ',1)) AS first_name,
       initcap(nullif(regexp_replace(btrim(coalesce(b.contact,'')),'^\S+\s*',''),'')) AS last_name,
       kd.kids AS children, b.rel AS relationship, b.prog AS latest_program, b.centre,
       b.role AS contact_role, b.grp AS list_group, kd.last_at AS last_activity
FROM best b JOIN kids kd USING (k);

REVOKE ALL ON public.v_rra_newsletter_contacts FROM anon, authenticated;
REVOKE ALL ON public.v_rra_newsletter_optouts FROM anon, authenticated;
COMMENT ON VIEW public.v_rra_newsletter_contacts IS 'Master newsletter audience (Andy, 14 Dec 2026). Existing-relationship contacts only, opt-outs / under-16 own addresses / staff / test removed. Synced daily to the private Google Sheet "RRA Newsletter List" in the rracademyaustralia account. Admin only.';
COMMENT ON VIEW public.v_rra_newsletter_optouts IS 'Everyone who must not receive marketing email, with reason. Admin only.';
