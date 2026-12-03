import { apiRequest } from './api';

export type FeeStatus =
  | 'paid'
  | 'partial'
  | 'pending'
  | 'overdue';

export type PaymentMethod =
  | 'cash'
  | 'upi'
  | 'bank_transfer'
  | 'card'
  | 'other';

export type FeeRecord = {
  id: string;
  studentId: string;
  studentName: string;
  course: string;
  title: string;
  amount: number;
  dueDate: string;
  paidAmount: number;
  balanceAmount: number;
  status: FeeStatus;
  createdAt: string;
};

export type FeeSummary = {
  totalFees: number;
  totalAmount: number;
  collectedAmount: number;
  outstandingAmount: number;
  overdueCount: number;
};

type FeeListResponse = {
  fees: FeeRecord[];
  summary: FeeSummary;
};

type CreateFeeResponse = {
  fee: {
    id: string;
  };
};

type PaymentResponse = {
  payment: {
    id: string;
  };
  remainingBalance: number;
};

export async function fetchFees(): Promise<FeeListResponse> {
  const response = await apiRequest<FeeListResponse>('/fees');
  return response.data;
}

export async function createFee(data: {
  studentId: string;
  title: string;
  amount: number;
  dueDate: string;
}): Promise<CreateFeeResponse['fee']> {
  const response = await apiRequest<CreateFeeResponse>('/fees', {
    method: 'POST',
    body: JSON.stringify(data),
  });

  return response.data.fee;
}

export async function recordFeePayment(
  feeId: string,
  data: {
    amount: number;
    paymentDate: string;
    method: PaymentMethod;
    reference?: string;
  }
): Promise<PaymentResponse> {
  const response = await apiRequest<PaymentResponse>(
    `/fees/${feeId}/payments`,
    {
      method: 'POST',
      body: JSON.stringify(data),
    }
  );

  return response.data;
}