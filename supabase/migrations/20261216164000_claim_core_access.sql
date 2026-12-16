begin;

update public.claim_runtime_control
set access_mode = 'internal'
where id = 1;

grant execute on function
    public.get_my_claim_companies(),
    public.get_my_staff_claims(integer,integer),
    public.get_company_staff_claims(uuid,integer,integer),
    public.create_staff_claim(uuid,uuid,date,text,text,bigint),
    public.update_staff_claim(uuid,uuid,date,text,text,bigint,timestamptz),
    public.submit_staff_claim(uuid,uuid,timestamptz),
    public.withdraw_staff_claim(uuid,uuid,timestamptz),
    public.review_staff_claim(uuid,uuid,bigint,text,timestamptz),
    public.request_staff_claim_information(uuid,uuid,text,timestamptz),
    public.record_staff_claim_payment(uuid,uuid,uuid,bigint,date,text,text,text,timestamptz)
to authenticated;

commit;