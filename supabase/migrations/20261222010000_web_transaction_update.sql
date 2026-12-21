begin;

CREATE OR REPLACE FUNCTION public.web_update_transaction(p_book_id uuid, p_transaction_id uuid, p_expected_updated_at timestamp with time zone, p_changes jsonb)
 RETURNS account_transactions
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
    v_old public.account_transactions;
    v_new public.account_transactions;
    v_result public.account_transactions;
begin
    perform public.assert_financial_book_access(
        p_book_id, false
    );

    if p_transaction_id is null
       or p_expected_updated_at is null
       or p_changes is null
       or jsonb_typeof(p_changes) <> 'object'
       or p_changes = '{}'::jsonb
    then
        raise exception 'INVALID_TRANSACTION_INPUT';
    end if;

    if exists (
        select 1
        from jsonb_object_keys(p_changes) as k(key)
        where k.key not in (
            'fund_account_id',
            'transaction_type',
            'amount',
            'title',
            'category',
            'notes',
            'transaction_date'
        )
    ) then
        raise exception 'INVALID_TRANSACTION_FIELDS';
    end if;

    if exists (
        select 1
        from jsonb_each(p_changes) as j(key, value)
        where (
            j.key = 'amount'
            and jsonb_typeof(j.value) <> 'number'
        ) or (
            j.key = 'fund_account_id'
            and jsonb_typeof(j.value)
                not in ('string', 'null')
        ) or (
            j.key not in ('amount', 'fund_account_id')
            and jsonb_typeof(j.value) <> 'string'
        )
    ) then
        raise exception 'INVALID_TRANSACTION_FIELDS';
    end if;

    if current_setting('transaction_isolation')
        <> 'read committed'
    then
        raise exception 'INVALID_TRANSACTION_ISOLATION';
    end if;

    perform 1
    from public.account_books
    where id = p_book_id
      and is_archived = false
    for update;

    if not found then
        raise exception 'BOOK_ACCESS_DENIED';
    end if;

    perform public.assert_financial_book_access(
        p_book_id, false
    );

    select *
    into v_old
    from public.account_transactions
    where id = p_transaction_id
      and book_id = p_book_id
      and is_deleted = false
    for update;

    if not found then
        raise exception 'TRANSACTION_ACCESS_DENIED';
    end if;

    if public.can_access_book_transaction(
        p_book_id,
        v_old.created_by
    ) is not true then
        raise exception 'TRANSACTION_ACCESS_DENIED';
    end if;

    if v_old.updated_at is distinct from
        p_expected_updated_at
    then
        raise exception 'TRANSACTION_VERSION_CONFLICT';
    end if;

    if p_changes ? 'amount' then
        if (p_changes->>'amount')::numeric
            <> round((p_changes->>'amount')::numeric, 2)
        then
            raise exception 'INVALID_TRANSACTION_AMOUNT';
        end if;
    end if;

    v_new := jsonb_populate_record(
        v_old, p_changes
    );

    if v_new.amount is null
       or v_new.amount <= 0
       or v_new.amount > 999999999.99
       or v_new.amount <> round(v_new.amount, 2)
    then
        raise exception 'INVALID_TRANSACTION_AMOUNT';
    end if;

    if v_new.transaction_type is null
       or v_new.transaction_type
          not in ('income', 'expense')
    then
        raise exception 'INVALID_TRANSACTION_TYPE';
    end if;

    if v_new.transaction_date is null
       or not isfinite(v_new.transaction_date)
       or v_new.transaction_date < date '0001-01-01'
       or v_new.transaction_date >
          (now() at time zone 'Asia/Kuala_Lumpur')::date
    then
        raise exception 'INVALID_TRANSACTION_DATE';
    end if;

    if v_new.title is null
       or char_length(btrim(v_new.title)) > 150
       or v_new.category is null
       or char_length(btrim(v_new.category))
          not between 1 and 80
       or v_new.notes is null
       or char_length(v_new.notes) > 2000
    then
        raise exception 'INVALID_TRANSACTION_TEXT';
    end if;

    if v_new.fund_account_id is null
       and exists (
           select 1
           from public.fund_accounts a
           where a.book_id = p_book_id
             and a.is_archived = false
             and (
                 a.account_scope = 'permanent'
                 or a.active_date = v_new.transaction_date
             )
       )
    then
        raise exception 'FUND_ACCOUNT_REQUIRED';
    end if;

    update public.account_transactions
    set
        fund_account_id = v_new.fund_account_id,
        transaction_type = v_new.transaction_type,
        amount = v_new.amount,
        title = btrim(v_new.title),
        category = btrim(v_new.category),
        notes = v_new.notes,
        transaction_date = v_new.transaction_date
    where id = p_transaction_id
      and book_id = p_book_id
      and is_deleted = false
    returning * into v_result;

    if not found then
        raise exception 'TRANSACTION_UPDATE_FAILED';
    end if;

    return v_result;
end;
$function$;

revoke all on function public.web_update_transaction(
    uuid, uuid, timestamptz, jsonb
) from public, anon, authenticated, service_role;

grant execute on function public.web_update_transaction(
    uuid, uuid, timestamptz, jsonb
) to authenticated;

commit;
