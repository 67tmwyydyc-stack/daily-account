begin;

do $$
begin
    if not exists (
        select 1
        from public.claim_runtime_control
        where id = 1
          and access_mode = 'internal'
    ) then
        raise exception 'INTERNAL_MODE_REQUIRED';
    end if;
end;
$$;

revoke all on function
    public.create_claim_company(uuid,text),
    public.create_claim_invitation(uuid,text,text),
    public.accept_claim_invitation(text),
    public.get_claim_company_invitations(uuid),
    public.revoke_claim_invitation(uuid,uuid),
    public.revoke_claim_company_member(uuid,uuid)
from public, anon, service_role;

grant execute on function
    public.create_claim_company(uuid,text),
    public.create_claim_invitation(uuid,text,text),
    public.accept_claim_invitation(text),
    public.get_claim_company_invitations(uuid),
    public.revoke_claim_invitation(uuid,uuid),
    public.revoke_claim_company_member(uuid,uuid)
to authenticated;

commit;