begin;

create table if not exists public.fund_account_recycle_bin (
    fund_account_id uuid primary key
        references public.fund_accounts(id)
        on delete restrict,
    book_id uuid not null
        references public.account_books(id)
        on delete restrict,
    deleted_by uuid not null,
    deleted_at timestamptz not null default now(),
    retention_days integer not null default 7
        check (retention_days in (7, 30)),
    expires_at timestamptz not null,
    restored_at timestamptz,
    processed_at timestamptz,
    constraint fund_recycle_expiry_check
        check (
            expires_at = deleted_at
                + retention_days * interval '24 hours'
        )
);

alter table public.fund_account_recycle_bin
    enable row level security;

revoke all on table public.fund_account_recycle_bin
    from public, anon, authenticated, service_role;

create index if not exists fund_recycle_book_idx
    on public.fund_account_recycle_bin(book_id);

create index if not exists fund_recycle_expiry_idx
    on public.fund_account_recycle_bin(expires_at)
    where restored_at is null
      and processed_at is null;

commit;
