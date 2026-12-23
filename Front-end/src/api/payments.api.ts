import apiClient from "@/lib/apiClient";

type ApiResponse<T> = {
  data: T;
};

export type Invoice = {
  id: string;
  billingMonth: string;
  dueDate?: string;
  amount: string | number;
  status: string;
};

export type PaymentInstructions = {
  provider: string;
  praNumber: string | null;
  qrCodeUrl: string | null;
  configured: boolean;
};

export type StudentPayment = {
  id: string;
  status: string;
  allocations: {
    invoice: {
      id: string;
    };
  }[];
};

export function getInvoices(enrollmentId: string) {
  return apiClient<ApiResponse<Invoice[]>>(
    `/api/enrollments/${encodeURIComponent(enrollmentId)}/invoices`,
  ).then((response) => response.data);
}

export function createInvoice(enrollmentId: string, billingMonth: string) {
  return apiClient<ApiResponse<Invoice>>(
    `/api/enrollments/${encodeURIComponent(enrollmentId)}/invoices`,
    {
      method: "POST",
      body: { billingMonth },
    },
  ).then((response) => response.data);
}

export function getPaymentInstructions() {
  return apiClient<ApiResponse<PaymentInstructions>>(
    "/api/payments/instructions",
  ).then((response) => response.data);
}

export function getMyPayments() {
  return apiClient<ApiResponse<StudentPayment[]>>("/api/payments/me").then(
    (response) => response.data,
  );
}

export function submitPayment(input: {
  invoiceId: string;
  senderNumber: string;
  transactionId: string;
}) {
  return apiClient<ApiResponse<StudentPayment>>("/api/payments", {
    method: "POST",
    body: input,
  }).then((response) => response.data);
}
