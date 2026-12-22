-- UPDATE 16: lets "Send Outreach" save emails.
-- The outreach table had an old rule that rejected the channel "Email",
-- so sending failed with: violates check constraint "outreach_channel_check".
-- This replaces the old rules with ones that accept every value BaseLead uses
-- (upper or lower case). Safe to run more than once. Deletes no data.

alter table public.outreach drop constraint if exists outreach_channel_check;
alter table public.outreach add constraint outreach_channel_check
  check (channel is null or lower(channel) in ('email', 'linkedin', 'phone', 'call', 'sms', 'whatsapp', 'other'));

alter table public.outreach drop constraint if exists outreach_status_check;
alter table public.outreach add constraint outreach_status_check
  check (status is null or lower(replace(status, '-', '_')) in (
    'draft', 'scheduled', 'queued', 'sending', 'sent', 'opened', 'replied', 'interested',
    'not_interested', 'follow_up', 'bounced', 'failed', 'cancelled'
  ));

notify pgrst, 'reload schema';

select 'UPDATE 16 done' as result;
