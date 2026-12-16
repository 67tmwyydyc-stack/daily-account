begin;
CREATE OR REPLACE FUNCTION public.assert_financial_book_access(p_book_id uuid, p_manager_only boolean)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
    v_role text;
begin
    if auth.uid() is null
       or public.mobile_has_active_session() is not true
       or p_book_id is null
       or p_manager_only is null
    then
        raise exception 'BOOK_ACCESS_DENIED';
    end if;

    if not exists (
        select 1
        from public.account_books
        where id = p_book_id
          and is_archived = false
    ) then
        raise exception 'BOOK_ACCESS_DENIED';
    end if;

    v_role := public.get_book_role(p_book_id);

    if v_role is null
       or v_role not in ('owner', 'manager', 'staff')
    then
        raise exception 'BOOK_ACCESS_DENIED';
    end if;

    if p_manager_only
       and v_role not in ('owner', 'manager')
    then
        raise exception 'BOOK_ACCESS_DENIED';
    end if;

    if public.passes_book_pin_gate(p_book_id)
       is not true
    then
        raise exception 'BOOK_LOCKED';
    end if;

    if p_manager_only
       and public.can_manage_book_finances(p_book_id)
           is not true
    then
        raise exception 'BOOK_ACCESS_DENIED';
    end if;
end;
$function$;
revoke all on function public.assert_financial_book_access(uuid,boolean) from public, anon, authenticated, service_role;

CREATE OR REPLACE FUNCTION public.create_fixed_expense(p_book_id uuid, p_id uuid, p_title text, p_category text, p_amount numeric, p_frequency text, p_recurring_rule_id uuid DEFAULT NULL::uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
    v_existing public.fixed_expenses%rowtype;
    v_result public.fixed_expenses%rowtype;
BEGIN
    perform public.assert_financial_book_access(p_book_id, true);
    if auth.uid() is null
       or public.can_manage_book_finances(
           p_book_id
       ) is not true
    then
        raise exception 'BOOK_ACCESS_DENIED';
    end if;

    if p_id is null then
        raise exception 'INVALID_REQUEST';
    end if;

    perform 1
    from public.account_books
    where id = p_book_id
      and is_archived = false
    for update;

    if not found
       or public.can_manage_book_finances(
           p_book_id
       ) is not true
    then
        raise exception 'BOOK_ACCESS_DENIED';
    end if;

    if p_recurring_rule_id is not null then
        p_title := null;
        p_category := null;
        p_amount := null;
        p_frequency := null;
    else
        p_title := btrim(p_title);
        p_category := btrim(p_category);

        if p_title is null
           or length(p_title) not between 1 and 150
           or p_category is null
           or length(p_category) not between 1 and 80
           or p_amount is null
           or p_amount <= 0
           or p_amount > 999999999.99
           or p_amount <> round(p_amount, 2)
           or p_frequency is null
           or p_frequency not in (
               'weekly',
               'monthly',
               'quarterly',
               'yearly'
           )
        then
            raise exception 'INVALID_FIXED_EXPENSE';
        end if;
    end if;

    select *
    into v_existing
    from public.fixed_expenses
    where id = p_id
      and book_id = p_book_id;

    if found then
        if v_existing.created_by = auth.uid()
           and v_existing.title
               is not distinct from p_title
           and v_existing.category
               is not distinct from p_category
           and v_existing.amount
               is not distinct from p_amount
           and v_existing.frequency
               is not distinct from p_frequency
           and v_existing.recurring_rule_id
               is not distinct from p_recurring_rule_id
           and v_existing.is_active = true
        then
            return to_jsonb(v_existing);
        end if;

        raise exception 'FIXED_EXPENSE_REQUEST_CONFLICT';
    end if;

    if (
        select count(*)
        from public.fixed_expenses
        where book_id = p_book_id
    ) >= 1000 then
        raise exception 'FIXED_EXPENSE_DATA_LIMIT';
    end if;

    if p_recurring_rule_id is not null then
        if not exists (
            select 1
            from public.scheduled_bill_recurring_rules r
            join public.scheduled_bill_templates t
              on t.id = r.template_id
             and t.book_id = r.book_id
            where r.id = p_recurring_rule_id
              and r.book_id = p_book_id
              and t.bill_type = 'expense'
              and t.is_active = true
              and public.can_run_recurring_rule(
                  p_book_id,
                  r.id
              ) is true
              and (
                  r.end_date is null
                  or r.end_date >=
                      (now() at time zone
                      'Asia/Kuala_Lumpur')::date
              )
        ) then
            raise exception 'INVALID_RECURRING_SOURCE';
        end if;
    end if;

    insert into public.fixed_expenses (
        id,
        book_id,
        created_by,
        title,
        category,
        amount,
        frequency,
        recurring_rule_id
    )
    values (
        p_id,
        p_book_id,
        auth.uid(),
        p_title,
        p_category,
        p_amount,
        p_frequency,
        p_recurring_rule_id
    )
    returning * into v_result;

    return to_jsonb(v_result);

exception
    when unique_violation then
        raise exception 'FIXED_EXPENSE_REQUEST_CONFLICT';
end;
$function$;
revoke all on function public.create_fixed_expense(uuid,uuid,text,text,numeric,text,uuid) from public, anon, authenticated, service_role;
grant execute on function public.create_fixed_expense(uuid,uuid,text,text,numeric,text,uuid) to authenticated;

CREATE OR REPLACE FUNCTION public.get_fixed_expense_snapshot(p_book_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
    v_items jsonb;
    v_count bigint;
BEGIN
    -- STEP_811_FIXED_READ_GUARD
    perform public.assert_financial_book_access(p_book_id, true);
    if auth.uid() is null
       or public.can_manage_book_finances(p_book_id)
          is not true
    then
        raise exception 'BOOK_ACCESS_DENIED';
    end if;

    select count(*)
    into v_count
    from public.fixed_expenses
    where book_id = p_book_id;

    if v_count > 1000 then
        raise exception 'FIXED_EXPENSE_DATA_LIMIT';
    end if;

    select coalesce(
        jsonb_agg(
            jsonb_build_object(
                'id', f.id,
                'book_id', f.book_id,
                'title', coalesce(f.title, t.title),
                'category', coalesce(f.category, t.category),
                'amount', coalesce(f.amount, t.amount)::text,
                'frequency', coalesce(f.frequency, r.frequency),
                'recurring_rule_id', f.recurring_rule_id,
                'updated_at', f.updated_at,
                'configured_active', f.is_active,
                'is_active',
                    f.is_active and (
                        f.recurring_rule_id is null
                        or (
                            coalesce(t.is_active, false)
                            and t.bill_type = 'expense'
                            and public.can_run_recurring_rule(
                                f.book_id,
                                r.id
                            ) is true
                            and (
                                r.end_date is null
                                or r.end_date >=
                                    (now() at time zone
                                    'Asia/Kuala_Lumpur')::date
                            )
                        )
                    )
            )
            order by f.created_at, f.id
        ),
        '[]'::jsonb
    )
    into v_items
    from public.fixed_expenses f
    left join public.scheduled_bill_recurring_rules r
      on r.id = f.recurring_rule_id
     and r.book_id = f.book_id
    left join public.scheduled_bill_templates t
      on t.id = r.template_id
     and t.book_id = f.book_id
    where f.book_id = p_book_id;

    return jsonb_build_object(
        'book_id', p_book_id,
        'items', v_items
    );
end;
$function$;
revoke all on function public.get_fixed_expense_snapshot(uuid) from public, anon, authenticated, service_role;
grant execute on function public.get_fixed_expense_snapshot(uuid) to authenticated;

CREATE OR REPLACE FUNCTION public.get_monthly_budget_snapshot(p_book_id uuid, p_budget_month date)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE
 SET search_path TO ''
AS $function$
declare
    v_next_month date;
    v_budgets jsonb;
    v_expenses jsonb;
    v_total numeric;
    v_count bigint;
begin
    if auth.uid() is null then
        raise exception 'AUTH_REQUIRED';
    end if;

    if p_book_id is null
       or p_budget_month is null
       or extract(day from p_budget_month) <> 1
       or p_budget_month < date '1900-01-01'
       or p_budget_month > date '9998-12-01'
    then
        raise exception 'INVALID_BUDGET_MONTH';
    end if;

    if public.can_manage_book_finances(p_book_id)
       is not true then
        raise exception 'BOOK_ACCESS_DENIED';
    end if;

    v_next_month :=
        (p_budget_month + interval '1 month')::date;

    select
        count(*),
        coalesce(
            jsonb_agg(
                jsonb_build_object(
                    'id', b.id,
                    'book_id', b.book_id,
                    'budget_month', b.budget_month,
                    'budget_scope', b.budget_scope,
                    'category', b.category,
                    'amount', b.amount::text,
                    'updated_at', b.updated_at
                )
                order by b.budget_scope, b.category
            ),
            '[]'::jsonb
        )
    into v_count, v_budgets
    from (
        select *
        from public.monthly_budgets
        where book_id = p_book_id
          and budget_month = p_budget_month
        limit 1001
    ) b;

    if v_count > 1000 then
        raise exception 'BUDGET_DATA_LIMIT';
    end if;

    select
        count(*),
        coalesce(sum(e.amount), 0),
        coalesce(
            jsonb_agg(
                jsonb_build_object(
                    'category', e.category,
                    'amount', e.amount::text
                )
                order by e.category
            ),
            '[]'::jsonb
        )
    into v_count, v_total, v_expenses
    from (
        select
            category,
            sum(amount) as amount
        from public.account_transactions
        where book_id = p_book_id
          and transaction_type = 'expense'
          and is_deleted = false
          and transaction_date >= p_budget_month
          and transaction_date < v_next_month
        group by category
        limit 10001
    ) e;

    if v_count > 10000
       or v_total < 0
       or v_total > 999999999999.99 then
        raise exception 'BUDGET_DATA_LIMIT';
    end if;

    return jsonb_build_object(
        'book_id', p_book_id,
        'budget_month', p_budget_month,
        'budgets', v_budgets,
        'expenses', v_expenses,
        'total_expense', v_total::text
    );
end;
$function$;
revoke all on function public.get_monthly_budget_snapshot(uuid,date) from public, anon, authenticated, service_role;
grant execute on function public.get_monthly_budget_snapshot(uuid,date) to authenticated;

CREATE OR REPLACE FUNCTION public.remove_monthly_budget(p_book_id uuid, p_budget_id uuid, p_expected_updated_at timestamp with time zone)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
BEGIN
    perform public.assert_financial_book_access(p_book_id, true);
    if auth.uid() is null then
        raise exception 'AUTH_REQUIRED';
    end if;

    if p_book_id is null
       or p_budget_id is null
       or p_expected_updated_at is null then
        raise exception 'INVALID_BUDGET';
    end if;

    if public.can_manage_book_finances(p_book_id)
       is not true then
        raise exception 'BOOK_ACCESS_DENIED';
    end if;

    perform 1
    from public.account_books
    where id = p_book_id
      and is_archived = false
    for update;

    if not found
       or public.can_manage_book_finances(p_book_id)
          is not true then
        raise exception 'BOOK_ACCESS_DENIED';
    end if;

    delete from public.monthly_budgets
    where id = p_budget_id
      and book_id = p_book_id
      and updated_at = p_expected_updated_at;

    if not found then
        raise exception 'BUDGET_CHANGED';
    end if;

    return true;
end;
$function$;
revoke all on function public.remove_monthly_budget(uuid,uuid,timestamp with time zone) from public, anon, authenticated, service_role;
grant execute on function public.remove_monthly_budget(uuid,uuid,timestamp with time zone) to authenticated;

CREATE OR REPLACE FUNCTION public.save_monthly_budget(p_book_id uuid, p_budget_month date, p_budget_scope text, p_category text, p_amount numeric, p_expected_updated_at timestamp with time zone DEFAULT NULL::timestamp with time zone)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
    v_user_id uuid := auth.uid();
    v_existing public.monthly_budgets%rowtype;
    v_result public.monthly_budgets%rowtype;
    v_category text;
BEGIN
    perform public.assert_financial_book_access(p_book_id, true);
    if v_user_id is null then
        raise exception 'AUTH_REQUIRED';
    end if;

    if p_book_id is null
       or p_budget_month is null
       or extract(day from p_budget_month) <> 1
       or p_budget_month < date '1900-01-01'
       or p_budget_month > date '9998-12-01'
       or p_budget_scope is null
       or p_budget_scope not in ('total', 'category')
       or p_amount is null
       or p_amount <= 0
       or p_amount > 999999999.99
       or p_amount <> round(p_amount, 2)
    then
        raise exception 'INVALID_BUDGET';
    end if;

    v_category := btrim(coalesce(p_category, ''));

    if p_budget_scope = 'total' then
        if v_category <> '' then
            raise exception 'INVALID_CATEGORY';
        end if;
    elsif length(v_category) not between 1 and 80 then
        raise exception 'INVALID_CATEGORY';
    end if;

    if public.can_manage_book_finances(p_book_id)
       is not true then
        raise exception 'BOOK_ACCESS_DENIED';
    end if;

    perform 1
    from public.account_books
    where id = p_book_id
      and is_archived = false
    for update;

    if not found
       or public.can_manage_book_finances(p_book_id)
          is not true then
        raise exception 'BOOK_ACCESS_DENIED';
    end if;

    select *
    into v_existing
    from public.monthly_budgets
    where book_id = p_book_id
      and budget_month = p_budget_month
      and budget_scope = p_budget_scope
      and category = v_category
    for update;

    if found then
        if p_expected_updated_at is null
           or v_existing.updated_at
              is distinct from p_expected_updated_at then
            raise exception 'BUDGET_CHANGED';
        end if;

        update public.monthly_budgets
        set amount = p_amount,
            updated_at = greatest(
                clock_timestamp(),
                v_existing.updated_at + interval '1 microsecond'
            )
        where id = v_existing.id
          and book_id = p_book_id
        returning * into v_result;
    else
        if p_expected_updated_at is not null then
            raise exception 'BUDGET_CHANGED';
        end if;

        if (
            select count(*)
            from public.monthly_budgets
            where book_id = p_book_id
              and budget_month = p_budget_month
        ) >= 1000 then
            raise exception 'BUDGET_DATA_LIMIT';
        end if;

        insert into public.monthly_budgets (
            book_id,
            created_by,
            budget_month,
            budget_scope,
            category,
            amount
        )
        values (
            p_book_id,
            v_user_id,
            p_budget_month,
            p_budget_scope,
            v_category,
            p_amount
        )
        returning * into v_result;
    end if;

    return to_jsonb(v_result);
end;
$function$;
revoke all on function public.save_monthly_budget(uuid,date,text,text,numeric,timestamp with time zone) from public, anon, authenticated, service_role;
grant execute on function public.save_monthly_budget(uuid,date,text,text,numeric,timestamp with time zone) to authenticated;

CREATE OR REPLACE FUNCTION public.update_fixed_expense(p_book_id uuid, p_id uuid, p_title text, p_category text, p_amount numeric, p_frequency text, p_active boolean, p_expected_updated_at timestamp with time zone)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
    v_existing public.fixed_expenses%rowtype;
    v_result public.fixed_expenses%rowtype;
BEGIN
    perform public.assert_financial_book_access(p_book_id, true);
    if auth.uid() is null
       or public.can_manage_book_finances(p_book_id)
          is not true
    then
        raise exception 'BOOK_ACCESS_DENIED';
    end if;

    if p_active is null
       or p_expected_updated_at is null
    then
        raise exception 'INVALID_REQUEST';
    end if;

    perform 1
    from public.account_books
    where id = p_book_id
      and is_archived = false
    for update;

    if not found
       or public.can_manage_book_finances(p_book_id)
          is not true
    then
        raise exception 'BOOK_ACCESS_DENIED';
    end if;

    select *
    into v_existing
    from public.fixed_expenses
    where id = p_id
      and book_id = p_book_id
      and updated_at = p_expected_updated_at
    for update;

    if not found then
        raise exception 'FIXED_EXPENSE_CHANGED';
    end if;

    if v_existing.recurring_rule_id is not null then
        p_title := null;
        p_category := null;
        p_amount := null;
        p_frequency := null;
    else
        p_title := btrim(p_title);

p_category := btrim(p_category);

        -- STEP_810_FIXED_VALIDATION
        if p_title is null
           or length(p_title) not between 1 and 150
           or p_category is null
           or length(p_category) not between 1 and 80
           or p_amount is null
           or p_amount <= 0
           or p_amount > 999999999.99
           or p_amount <> round(p_amount, 2)
           or p_frequency is null
           or p_frequency not in (
               'weekly',
               'monthly',
               'quarterly',
               'yearly'
           )
        then
            raise exception 'INVALID_FIXED_EXPENSE';
        end if;

    end if;

    update public.fixed_expenses
    set title = p_title,
        category = p_category,
        amount = p_amount,
        frequency = p_frequency,
        is_active = p_active,
        updated_at = greatest(
            clock_timestamp(),
            v_existing.updated_at
                + interval '1 microsecond'
        )
    where id = p_id
      and book_id = p_book_id
    returning * into v_result;

    return to_jsonb(v_result);
end;
$function$;
revoke all on function public.update_fixed_expense(uuid,uuid,text,text,numeric,text,boolean,timestamp with time zone) from public, anon, authenticated, service_role;
grant execute on function public.update_fixed_expense(uuid,uuid,text,text,numeric,text,boolean,timestamp with time zone) to authenticated;

commit;
