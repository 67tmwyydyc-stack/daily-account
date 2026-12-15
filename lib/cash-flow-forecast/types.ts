import type {
  ForecastPeriod,
} from "./config";

export type ForecastScenario =
  | "expected"
  | "conservative";

export type ForecastDay = {
  date: string;
  expectedIncomeCents: number;
  expectedExpenseCents: number;
  closingBalanceCents: number;
  hasShortfall: boolean;
};

export type CashFlowForecast = {
  period: ForecastPeriod;
  scenario: ForecastScenario;
  startDate: string;
  endDate: string;
  openingBalanceCents: number;
  totalIncomeCents: number;
  totalExpenseCents: number;
  closingBalanceCents: number;
  lowestBalanceCents: number;
  firstShortfallDate: string | null;
  overdueIncomeCents: number;
  overdueExpenseCents: number;
  days: ForecastDay[];
};
