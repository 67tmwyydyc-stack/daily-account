begin;

CREATE OR REPLACE FUNCTION public.get_fund_account_recycle_bin(p_book_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
    v_items jsonb;
begin
    perform public.assert_financial_book_access(
        p_book_id, true
    );

    select coalesce(
        jsonb_agg(
            jsonb_build_object(
                'account_id', a.id,
                'name', a.name,
                'account_type', a.account_type,
                'account_scope', a.account_scope,
                'deleted_at', r.deleted_at,
                'expires_at', r.expires_at,
                'retention_days', r.retention_days,
                'days_remaining',
                    greatest(
                        0,
                        ceil(
                            extract(epoch from (
                                r.expires_at
                                - statement_timestamp()
                            )) / 86400
                        )
                    )
            )
            order by r.expires_at
        ),
        '[]'::jsonb
    )
    into v_items
    from public.fund_account_recycle_bin r
    join public.fund_accounts a
      on a.id = r.fund_account_id
     and a.book_id = r.book_id
    where r.book_id = p_book_id
      and r.restored_at is null
      and r.processed_at is null
      and r.expires_at > statement_timestamp()
      and a.is_archived = true;

    return jsonb_build_object(
        'book_id', p_book_id,
        'items', v_items
    );
end;
$function$
;

CREATE OR REPLACE FUNCTION public.guard_fund_account_recycle()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
    if exists (
        select 1
        from public.fund_account_recycle_bin r
        where r.fund_account_id = old.id
          and r.restored_at is null
          and r.processed_at is null
    ) then
        raise exception 'ACCOUNT_IN_RECYCLE_BIN';
    end if;

    return new;
end;
$function$
;

CREATE OR REPLACE FUNCTION public.guard_fund_recycle_book_identity()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
    if not exists (
        select 1
        from public.fund_accounts a
        where a.id = new.fund_account_id
          and a.book_id = new.book_id
    ) then
        raise exception 'RECYCLE_BOOK_MISMATCH';
    end if;

    if tg_op = 'UPDATE' then
        if new.book_id is distinct from old.book_id
           or new.fund_account_id
              is distinct from old.fund_account_id
        then
            raise exception 'RECYCLE_IDENTITY_IMMUTABLE';
        end if;
    end if;

    return new;
end;
$function$
;

CREATE OR REPLACE FUNCTION public.process_fund_account_recycle_bin()
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
    v_item record;
    v_count integer := 0;
begin
    if current_setting('transaction_isolation')
        <> 'read committed'
    then
        raise exception 'INVALID_TRANSACTION_ISOLATION';
    end if;

    for v_item in
        select fund_account_id, book_id
        from public.fund_account_recycle_bin
        where restored_at is null
          and processed_at is null
          and expires_at <= clock_timestamp()
        order by expires_at, fund_account_id
        limit 100
    loop
        perform 1
        from public.account_books
        where id = v_item.book_id
        for update skip locked;

        if not found then
            continue;
        end if;

        perform 1
        from public.fund_accounts
        where id = v_item.fund_account_id
          and book_id = v_item.book_id
          and is_archived = true
        for update;

        if not found then
            continue;
        end if;

        update public.fund_account_recycle_bin
        set processed_at = clock_timestamp()
        where fund_account_id = v_item.fund_account_id
          and book_id = v_item.book_id
          and restored_at is null
          and processed_at is null
          and expires_at <= clock_timestamp();

        if found then
            v_count := v_count + 1;
        end if;
    end loop;

    return v_count;
end;
$function$
;

CREATE OR REPLACE FUNCTION public.recycle_fund_account(p_book_id uuid, p_account_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
    v_account public.fund_accounts;
    v_deleted_at timestamptz;
    v_expires_at timestamptz;
    v_retention integer := 7;
begin
    perform public.assert_financial_book_access(
        p_book_id, true
    );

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
        p_book_id, true
    );

    select *
    into v_account
    from public.fund_accounts
    where id = p_account_id
      and book_id = p_book_id
    for update;

    if not found then
        raise exception 'FUND_ACCOUNT_NOT_FOUND';
    end if;

    select expires_at
    into v_expires_at
    from public.fund_account_recycle_bin
    where fund_account_id = p_account_id
      and book_id = p_book_id
      and restored_at is null
      and processed_at is null;

    if found then
        return jsonb_build_object(
            'success', true,
            'duplicate', true,
            'account_id', p_account_id,
            'expires_at', v_expires_at
        );
    end if;

    perform public.update_fund_account(
        p_account_id,
        v_account.name,
        v_account.sort_order,
        true,
        false
    );

    v_deleted_at := clock_timestamp();

    v_expires_at := v_deleted_at
        + v_retention * interval '24 hours';

    insert into public.fund_account_recycle_bin (
        fund_account_id,
        book_id,
        deleted_by,
        deleted_at,
        retention_days,
        expires_at,
        restored_at,
        processed_at
    )
    values (
        p_account_id,
        p_book_id,
        auth.uid(),
        v_deleted_at,
        v_retention,
        v_expires_at,
        null,
        null
    )
    on conflict (fund_account_id)
    do update set
        deleted_by = excluded.deleted_by,
        deleted_at = excluded.deleted_at,
        retention_days = excluded.retention_days,
        expires_at = excluded.expires_at,
        restored_at = null,
        processed_at = null;

    return jsonb_build_object(
        'success', true,
        'duplicate', false,
        'account_id', p_account_id,
        'expires_at', v_expires_at
    );
end;
$function$
;

CREATE OR REPLACE FUNCTION public.restore_recycled_fund_account(p_book_id uuid, p_account_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
    v_account public.fund_accounts;
    v_recycle public.fund_account_recycle_bin;
begin
    perform public.assert_financial_book_access(
        p_book_id, true
    );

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
        p_book_id, true
    );

    select *
    into v_account
    from public.fund_accounts
    where id = p_account_id
      and book_id = p_book_id
    for update;

    if not found then
        raise exception 'FUND_ACCOUNT_NOT_FOUND';
    end if;

    select *
    into v_recycle
    from public.fund_account_recycle_bin
    where fund_account_id = p_account_id
      and book_id = p_book_id
    for update;

    if not found then
        raise exception 'RECYCLE_RECORD_NOT_FOUND';
    end if;

    if v_recycle.restored_at is not null then
        if v_account.is_archived = false then
            return jsonb_build_object(
                'success', true,
                'duplicate', true,
                'account_id', p_account_id
            );
        end if;

        raise exception 'RECYCLE_RECORD_NOT_ACTIVE';
    end if;

    if v_recycle.processed_at is not null
       or v_recycle.expires_at <= clock_timestamp()
    then
        raise exception 'RECYCLE_PERIOD_EXPIRED';
    end if;

    update public.fund_account_recycle_bin
    set restored_at = clock_timestamp()
    where fund_account_id = p_account_id
      and book_id = p_book_id;

    perform public.update_fund_account(
        p_account_id,
        v_account.name,
        v_account.sort_order,
        false,
        false
    );

    return jsonb_build_object(
        'success', true,
        'duplicate', false,
        'account_id', p_account_id
    );
end;
$function$
;



drop trigger if exists guard_fund_account_recycle_update
on public.fund_accounts;

create trigger guard_fund_account_recycle_update
before update on public.fund_accounts
for each row
execute function public.guard_fund_account_recycle();

drop trigger if exists guard_fund_recycle_identity
on public.fund_account_recycle_bin;

create trigger guard_fund_recycle_identity
before insert or update
on public.fund_account_recycle_bin
for each row
execute function public.guard_fund_recycle_book_identity();

revoke all on function public.recycle_fund_account(uuid, uuid)
from public, anon, authenticated, service_role;

revoke all on function public.restore_recycled_fund_account(uuid, uuid)
from public, anon, authenticated, service_role;

revoke all on function public.get_fund_account_recycle_bin(uuid)
from public, anon, authenticated, service_role;

revoke all on function public.guard_fund_account_recycle()
from public, anon, authenticated, service_role;

revoke all on function public.guard_fund_recycle_book_identity()
from public, anon, authenticated, service_role;

revoke all on function public.process_fund_account_recycle_bin()
from public, anon, authenticated, service_role;

grant execute on function public.recycle_fund_account(uuid, uuid)
to authenticated;

grant execute on function public.restore_recycled_fund_account(uuid, uuid)
to authenticated;

grant execute on function public.get_fund_account_recycle_bin(uuid)
to authenticated;

commit;
