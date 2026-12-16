begin;

do $$
declare
    v_function regprocedure;
begin
    foreach v_function in array array[
        'public.save_monthly_budget(uuid,date,text,text,numeric,timestamptz)'::regprocedure,
        'public.remove_monthly_budget(uuid,uuid,timestamptz)'::regprocedure
    ]
    loop
        if position(
            'perform public.assert_financial_book_access(p_book_id, true);'
            in lower(pg_get_functiondef(v_function))
        ) = 0 then
            raise exception 'BUDGET_GUARD_MISSING';
        end if;

        execute format(
            'revoke execute on function %s from public, anon, service_role',
            v_function
        );

        execute format(
            'grant execute on function %s to authenticated',
            v_function
        );
    end loop;
end;
$$;

commit;