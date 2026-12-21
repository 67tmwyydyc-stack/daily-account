import {
  type FundAccount,
  getAvailableFundAccounts,
} from "./config";

import {
  type AccountTransaction,
  type TransactionTotals,
  calculateTransactionTotals,
  isValidTransactionDate,
} from "@/lib/transactions/config";

import {
  type FundAccountTransfer,
  type FundTransferTotals,
  calculateFundTransferTotals,
} from "./transfers";

export interface FundAccountTotals
  extends TransactionTotals,
    FundTransferTotals {
  accountId: string | null;
  account: FundAccount | null;
  isUnclassified: boolean;
  isMissingAccount: boolean;
  transactions: AccountTransaction[];
  netCashFlow: number;
}

export interface DailyFundAccountTotals {
  accounts: FundAccountTotals[];
  total: TransactionTotals;
  totalTransferred: number;
  totalTransferCount: number;
  totalNetCashFlow: number;
}

function toSafeCents(
  amount: number
): number {
  const cents = Math.round(amount * 100);

  if (!Number.isSafeInteger(cents)) {
    throw new Error(
      "FUND_ACCOUNT_TOTAL_OVERFLOW"
    );
  }

  return cents;
}

function addSafeCents(
  a: number,
  b: number
): number {
  const result = a + b;

  if (!Number.isSafeInteger(result)) {
    throw new Error(
      "FUND_ACCOUNT_TOTAL_OVERFLOW"
    );
  }

  return result;
}

export function calculateFundAccountTotals(
  accounts: FundAccount[],
  transactions: AccountTransaction[],
  date: string,
  transfers: FundAccountTransfer[] = []
): DailyFundAccountTotals {
  if (!isValidTransactionDate(date)) throw new Error("INVALID_FUND_DATE");

  const books = new Set<string>();
  function checkRows(rows: { id: string; book_id: string }[]) {
    const ids = new Set<string>();
    for (const row of rows) {
      if (!row.book_id || !row.id) throw new Error("INVALID_FUND_ROW");
      books.add(row.book_id);
      if (books.size > 1) throw new Error("FUND_ACCOUNT_BOOK_MISMATCH");
      const key = row.id.toLowerCase();
      if (ids.has(key)) throw new Error("DUPLICATE_FUND_ROW");
      ids.add(key);
    }
  }
  checkRows(accounts);
  checkRows(transactions);
  checkRows(transfers);

  const activeTransactions = transactions.filter(
    (transaction) =>
      !transaction.is_deleted &&
      transaction.transaction_date === date
  );

  const activeTransfers = transfers.filter(
    transfer => !transfer.is_deleted && transfer.transfer_date === date
  );

  const accountMap = new Map(
    accounts.map((account) => [
      account.id,
      account,
    ])
  );

  const grouped = new Map<
    string | null,
    AccountTransaction[]
  >();

  const availableAccounts =
    getAvailableFundAccounts(accounts, date);

  for (const account of availableAccounts) {
    grouped.set(account.id, []);
  }

  for (const transaction of activeTransactions) {
    const accountId =
      transaction.fund_account_id ?? null;

    const existing = grouped.get(accountId);

    if (existing) {
      existing.push(transaction);
    } else {
      grouped.set(accountId, [transaction]);
    }
  }

  let transferredCents = 0;

  for (const transfer of activeTransfers) {
    if (
      transfer.from_account_id ===
        transfer.to_account_id ||
      !Number.isFinite(transfer.amount) ||
      transfer.amount <= 0 ||
      transfer.amount > 999999999.99
    ) {
      throw new Error(
        "INVALID_TRANSFER_AMOUNT"
      );
    }

    transferredCents = addSafeCents(
      transferredCents,
      toSafeCents(transfer.amount)
    );

    if (!grouped.has(transfer.from_account_id)) {
      grouped.set(
        transfer.from_account_id,
        []
      );
    }

    if (!grouped.has(transfer.to_account_id)) {
      grouped.set(
        transfer.to_account_id,
        []
      );
    }
  }

  const results: FundAccountTotals[] = [];

  let combinedCashFlowCents = 0;

  for (const [accountId, rows] of grouped) {
    const account =
      accountId === null
        ? null
        : accountMap.get(accountId) ?? null;

    const totals =
      calculateTransactionTotals(rows);

    const transferTotals: FundTransferTotals =
      accountId === null
        ? {
            transferIn: 0,
            transferOut: 0,
            netTransfer: 0,
            transferCount: 0,
          }
        : calculateFundTransferTotals(
            accountId,
            activeTransfers,
            date
          );

    const netCashFlowCents = addSafeCents(
      toSafeCents(totals.netIncome),
      toSafeCents(
        transferTotals.netTransfer
      )
    );

    combinedCashFlowCents = addSafeCents(
      combinedCashFlowCents,
      netCashFlowCents
    );

    results.push({
      accountId,
      account,
      isUnclassified: accountId === null,
      isMissingAccount:
        accountId !== null &&
        account === null,
      transactions: rows,
      ...totals,
      ...transferTotals,
      netCashFlow: netCashFlowCents / 100,
    });
  }

  results.sort((a, b) => {
    if (a.isUnclassified) {
      return b.isUnclassified ? 0 : 1;
    }

    if (b.isUnclassified) {
      return -1;
    }

    if (!a.account) {
      return b.account ? 1 : 0;
    }

    if (!b.account) {
      return -1;
    }

    return (
      Number(a.account.is_archived) -
        Number(b.account.is_archived) ||
      a.account.sort_order -
        b.account.sort_order ||
      a.account.created_at.localeCompare(
        b.account.created_at
      ) ||
      a.account.id.localeCompare(
        b.account.id
      )
    );
  });

  const total =
    calculateTransactionTotals(
      activeTransactions
    );

  if (
    combinedCashFlowCents !==
    toSafeCents(total.netIncome)
  ) {
    throw new Error(
      "FUND_ACCOUNT_TOTAL_MISMATCH"
    );
  }

  return {
    accounts: results,
    total,
    totalTransferred:
      transferredCents / 100,
    totalTransferCount:
      activeTransfers.length,
    totalNetCashFlow:
      combinedCashFlowCents / 100,
  };
}

export function getSingleFundAccountTotals(
  accountId: string | null,
  transactions: AccountTransaction[],
  date: string
): TransactionTotals {
  return calculateTransactionTotals(
    transactions.filter(
      (transaction) =>
        !transaction.is_deleted &&
        transaction.transaction_date === date &&
        (transaction.fund_account_id ?? null) ===
          accountId
    )
  );
}