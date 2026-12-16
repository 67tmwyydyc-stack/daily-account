begin;

do $$
declare
    v_function regprocedure;
begin
    foreach v_function in array array[
        'public.create_recurring_bill_atomic(uuid,uuid,text,text,text,numeric,text,text,date,date)'::regprocedure,
        'public.set_recurring_bill_active(uuid,uuid,boolean,timestamptz)'::regprocedure,
        'public.record_scheduled_bill_payment(uuid,uuid,uuid,numeric,date,uuid,timestamptz)'::regprocedure,
        'public.project_recurring_bill_events(uuid,date)'::regprocedure
    ]
    loop
        if v_function <> 'public.project_recurring_bill_events(uuid,date)'::regprocedure
           and position(
               'perform public.assert_financial_book_access(p_book_id, true);'
               in lower(pg_get_functiondef(v_function))
           ) = 0 then
            raise exception 'FINANCIAL_GUARD_MISSING';
        end if;

        execute format(
            'revoke all on function %s from public, anon, service_role',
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