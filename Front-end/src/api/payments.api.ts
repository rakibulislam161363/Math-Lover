import apiClient from "@/lib/apiClient";

type ApiResponse<T> = {
  data: T;
};

export type Invoice = {
  id: string;
  billingMonth: string;
  periodStart?: string;
  periodEnd?: string;
  dueDate?: string;
  amount: string | number;
  currency?: string;
  status: string;
  paidAt?: string | null;
  createdAt?: string;
  allocations?: {
    id: string;
    allocatedAmount: string | number;
    payment: {
      id: string;
      status: string;
      transactionId: string | null;
    };
  }[];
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
  transactionId?: string | null;
  senderNumber?: string | null;
  createdAt?: string;
  allocations: {
    invoice: {
      id: string;
      billingMonth?: string;
      amount?: string | number;
      status?: string;
    };
  }[];
};

export type AdminPayment = {
  id: string;
  amount: string | number;
  currency: string;
  status: string;
  senderNumber: string | null;
  transactionId: string | null;
  createdAt: string;
  validatedAt: string | null;
  student: {
    id: string;
    fullName: string;
    email: string;
    phone: string | null;
  };
  enrollment: {
    id: string;
    batch: {
      id: string;
      title: string;
      course: { title: string };
    };
  };
  allocations: {
    invoice: {
      id: string;
      billingMonth: string;
      amount: string | number;
      status: string;
    };
  }[];
  verifications: {
    id: string;
    decision: "APPROVED" | "REJECTED";
    reason: string | null;
    createdAt: string;
    admin: { id: string; fullName: string };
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

export function getPendingAdminPayments() {
  return apiClient<ApiResponse<AdminPayment[]>>("/api/payments/admin/pending").then(
    (response) => response.data,
  );
}

export function getAdminPaymentHistory() {
  return apiClient<ApiResponse<AdminPayment[]>>("/api/payments/admin/history").then(
    (response) => response.data,
  );
}

export function decideAdminPayment(input: {
  paymentId: string;
  decision: "APPROVED" | "REJECTED";
  reason?: string;
}) {
  return apiClient<ApiResponse<AdminPayment>>(
    `/api/payments/admin/${encodeURIComponent(input.paymentId)}/decision`,
    {
      method: "PATCH",
      body: {
        decision: input.decision,
        reason: input.reason,
      },
    },
  ).then((response) => response.data);
}
