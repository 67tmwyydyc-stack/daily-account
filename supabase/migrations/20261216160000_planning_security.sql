begin;

do $$
declare
    v_function record;
    v_definition text;
    v_updated text;
    v_count integer := 0;
begin
    if to_regprocedure(
        'public.assert_financial_book_access(uuid,boolean)'
    ) is null then
        raise exception 'FINANCIAL_GUARD_MISSING';
    end if;

    for v_function in
        select p.oid, p.proname
        from pg_proc p
        join pg_namespace n on n.oid = p.pronamespace
        where n.nspname = 'public'
          and p.prosecdef
          and p.proname in (
            'save_monthly_budget',
            'remove_monthly_budget',
            'create_fixed_expense',
            'update_fixed_expense',
            'create_recurring_bill_atomic',
            'set_recurring_bill_active',
            'record_scheduled_bill_payment'
          )
    loop
        v_definition := pg_get_functiondef(v_function.oid);

        if position(
            'perform public.assert_financial_book_access(p_book_id, true);'
            in lower(v_definition)
        ) = 0 then
            v_updated := regexp_replace(
                v_definition,
                '(^|\n)[ \t]*begin[ \t]*\r?\n',
                E'\\1BEGIN\n    perform public.assert_financial_book_access(p_book_id, true);\n',
                'i'
            );

            if v_updated = v_definition then
                raise exception 'ANCHOR_NOT_FOUND';
            end if;

            execute v_updated;
        end if;

        execute format(
            'revoke execute on function %s from public, anon',
            v_function.oid::regprocedure
        );

        v_count := v_count + 1;
    end loop;

    if v_count <> 7 then
        raise exception 'PLANNING_FUNCTION_COUNT_MISMATCH';
    end if;
end;
$$;

commit;