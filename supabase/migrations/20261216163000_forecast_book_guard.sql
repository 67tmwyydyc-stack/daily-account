begin;

do $$
declare
    v_definition text;
    v_updated text;
begin
    v_definition := pg_get_functiondef(
        'public.project_recurring_bill_events(uuid,date)'::regprocedure
    );

    if position(
        'STEP_846_FORECAST_BOOK_GUARD'
        in v_definition
    ) = 0 then

        v_updated := regexp_replace(
            v_definition,
            '(^|\n)[ \t]*begin[ \t]*\r?\n',
$patch$\1BEGIN
    -- STEP_846_FORECAST_BOOK_GUARD
    IF NOT EXISTS (
        SELECT 1
        FROM public.account_books
        WHERE id = p_book_id
          AND is_archived = false
    ) THEN
        RAISE EXCEPTION 'BOOK_ACCESS_DENIED';
    END IF;
$patch$,
            'i'
        );

        if v_updated = v_definition then
            raise exception 'FORECAST_ANCHOR_MISSING';
        end if;

        execute v_updated;
    end if;
end;
$$;

commit;