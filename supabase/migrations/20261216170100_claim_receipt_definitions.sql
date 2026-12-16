begin;
CREATE OR REPLACE FUNCTION public.finalize_claim_attachment(p_company_id uuid, p_claim_id uuid, p_attachment_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
    v_claim public.staff_claims%rowtype;
    v_attachment public.staff_claim_attachments%rowtype;
    v_metadata jsonb;
begin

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


    select *
    into v_claim
    from public.staff_claims
    where company_id = p_company_id
      and id = p_claim_id
      and employee_id = auth.uid()
    for update;

    if not found then
        raise exception 'CLAIM_ACCESS_DENIED';
    end if;

    select *
    into v_attachment
    from public.staff_claim_attachments
    where company_id = p_company_id
      and claim_id = p_claim_id
      and id = p_attachment_id
      and uploaded_by = auth.uid()
    for update;

    if not found then
        raise exception 'ATTACHMENT_UNAVAILABLE';
    end if;

    if v_attachment.status = 'active' then
        return jsonb_build_object(
            'attachment_id', v_attachment.id,
            'status', 'active',
            'duplicate', true
        );
    end if;

    if v_claim.approval_status not in (
        'draft', 'information_required'
    ) then
        raise exception 'CLAIM_ATTACHMENT_LOCKED';
    end if;

    if v_attachment.status <> 'pending' then
        raise exception 'INVALID_ATTACHMENT_STATUS';
    end if;

    select metadata
    into v_metadata
    from storage.objects
    where bucket_id = 'staff-claim-attachments'
      and name = v_attachment.object_path;

    if not found then
        raise exception 'ATTACHMENT_FILE_NOT_FOUND';
    end if;

    if (v_metadata ->> 'size') is null
       or (v_metadata ->> 'size') !~ '^[0-9]{1,10}$'
    then
        raise exception 'ATTACHMENT_METADATA_INVALID';
    end if;

    if (v_metadata ->> 'size')::bigint
           is distinct from v_attachment.size_bytes
       or (v_metadata ->> 'mimetype')
           is distinct from v_attachment.mime_type
    then
        raise exception 'ATTACHMENT_METADATA_MISMATCH';
    end if;

    update public.staff_claim_attachments
    set status = 'active'
    where id = p_attachment_id;

    insert into public.staff_claim_events (
        company_id,
        claim_id,
        actor_id,
        event_type
    )
    values (
        p_company_id,
        p_claim_id,
        auth.uid(),
        'attachment_added'
    );

    return jsonb_build_object(
        'attachment_id', p_attachment_id,
        'status', 'active',
        'duplicate', false
    );
end;
$function$;
CREATE OR REPLACE FUNCTION public.reserve_claim_attachment_checked(p_company_id uuid, p_claim_id uuid, p_attachment_id uuid, p_original_name text, p_mime_type text, p_size_bytes bigint, p_expected_updated_at timestamp with time zone)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
    v_claim public.staff_claims%rowtype;
    v_existing public.staff_claim_attachments%rowtype;
begin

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


    select *
    into v_claim
    from public.staff_claims
    where company_id = p_company_id
      and id = p_claim_id
      and employee_id = auth.uid()
    for update;

    if not found then
        raise exception 'CLAIM_ACCESS_DENIED';
    end if;

    if v_claim.approval_status not in (
        'draft',
        'information_required'
    ) then
        raise exception 'CLAIM_ATTACHMENT_LOCKED';
    end if;

    select *
    into v_existing
    from public.staff_claim_attachments
    where id = p_attachment_id
    for update;

    if found then
        if v_existing.company_id
               is distinct from p_company_id
           or v_existing.claim_id
               is distinct from p_claim_id
           or v_existing.uploaded_by
               is distinct from auth.uid()
           or v_existing.original_name
               is distinct from btrim(p_original_name)
           or v_existing.mime_type
               is distinct from p_mime_type
           or v_existing.size_bytes
               is distinct from p_size_bytes
           or v_existing.status not in (
               'pending', 'active'
           )
        then
            raise exception 'ATTACHMENT_UNAVAILABLE';
        end if;

        return jsonb_build_object(
            'attachment_id', v_existing.id,
            'object_path', v_existing.object_path,
            'status', v_existing.status,
            'duplicate', true
        );
    end if;

    if p_expected_updated_at is null
       or v_claim.updated_at
           is distinct from p_expected_updated_at
    then
        raise exception 'CLAIM_VERSION_CONFLICT';
    end if;

    return public.reserve_claim_attachment(
        p_company_id,
        p_claim_id,
        p_attachment_id,
        p_original_name,
        p_mime_type,
        p_size_bytes
    );
end;
$function$;
revoke all on function public.reserve_claim_attachment_checked(
    uuid,uuid,uuid,text,text,bigint,timestamptz
) from public, anon, authenticated, service_role;

revoke all on function public.finalize_claim_attachment(
    uuid,uuid,uuid
) from public, anon, authenticated, service_role;

commit;
