begin;

do $patch$
declare
    v_definition text;
    v_old text := 'if v_new.fund_account_id is null';
    v_new text := 'if v_new.fund_account_id is null
       and v_old.fund_account_id is not null';
begin
    v_definition := pg_get_functiondef(
        'public.web_update_transaction(uuid,uuid,timestamptz,jsonb)'
        ::regprocedure
    );

    if strpos(v_definition, v_new) = 0 then
        if (
            length(v_definition) -
            length(replace(v_definition, v_old, ''))
        ) / length(v_old) <> 1 then
            raise exception 'SOURCE MATCH FAILED';
        end if;

        execute replace(v_definition, v_old, v_new);
    end if;
end;
$patch$;

do $guard$
begin
    if not exists (
        select 1
        from pg_constraint
        where conrelid = 'public.fund_accounts'::regclass
        and conname = 'fund_accounts_name_required_beta'
    ) then
        alter table public.fund_accounts
        add constraint fund_accounts_name_required_beta
        check (
            name is not null
            and name ~ '[^[:space:]]'
        ) not valid;
    end if;
end;
$guard$;

commit;
