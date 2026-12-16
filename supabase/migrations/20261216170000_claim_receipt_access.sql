begin;

do $$
declare
    f regprocedure;
    definition text;
    patched text;
begin
    foreach f in array array[
        'public.reserve_claim_attachment_checked(uuid,uuid,uuid,text,text,bigint,timestamptz)'::regprocedure,
        'public.finalize_claim_attachment(uuid,uuid,uuid)'::regprocedure
    ]
    loop
        definition := pg_get_functiondef(f);

        if position(
            'STEP_896_RECEIPT_ACCESS' in definition
        ) = 0 then

            patched := replace(
                definition,
                'perform public.lock_claim_company(p_company_id);',
                $guard$
                perform public.lock_claim_company(p_company_id);

                -- STEP_896_RECEIPT_ACCESS
                if public.has_valid_claim_session() is not true
                   or public.can_edit_staff_claim_receipts(
                       p_company_id,
                       p_claim_id
                   ) is not true
                then
                    raise exception 'CLAIM_ACCESS_DENIED';
                end if;
                $guard$
            );

            if patched = definition then
                raise exception 'PATCH_FAILED: %', f;
            end if;

            execute patched;
        end if;
    end loop;
end;
$$;

commit;
