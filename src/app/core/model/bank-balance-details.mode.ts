export interface BankBalanceDetails {
  transactions: any[];
  initial_balance: {
    amount: string;
    amount_cents: string;
    entry_date: string;
  };
  initial_date: string;
  final_date: string;
  transactions_total: number;
}

export interface StaffBalance {
  staffId: string;
  balancePendent: number;
  balanceToBeReleased: number;
  balancePaymentService: number;
  balanceInProtestPaymentService: number;
  balanceAvailableForWithdrawPaymentService: number;
}
