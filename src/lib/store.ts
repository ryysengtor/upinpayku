import { create } from "zustand";

export type PaymentStatus = "idle" | "loading" | "pending" | "paid" | "success" | "expired" | "cancel" | "error";
export type AppView = "form" | "check" | "payment" | "success" | "expired";

export interface PaymentData {
  transactionId: string;
  originalAmount: number;
  totalAmount: number;
  uniqueNominal: number;
  useUniqueCode: boolean;
  packageIds: string[];
  expiredInMinutes: number;
  qrType: string;
  paymentMethod: string;
  useQris: boolean;
  qr_string: string;
  status: string;
  expiredAt?: string;
  message?: string;
}

export interface CustomerInfo {
  name: string;
  email: string;
  phone: string;
  productName: string;
}

interface UpinPayState {
  view: AppView;
  setView: (view: AppView) => void;
  status: PaymentStatus;
  setStatus: (status: PaymentStatus) => void;
  paymentData: PaymentData | null;
  setPaymentData: (data: PaymentData | null) => void;
  customerInfo: CustomerInfo;
  setCustomerInfo: (info: Partial<CustomerInfo>) => void;
  amount: number;
  setAmount: (amount: number) => void;
  selectedMethod: string;
  setSelectedMethod: (method: string) => void;
  isPolling: boolean;
  setIsPolling: (polling: boolean) => void;
  error: string | null;
  setError: (error: string | null) => void;
  reset: () => void;
}

const defaultCustomerInfo: CustomerInfo = {
  name: "",
  email: "",
  phone: "",
  productName: "Top Up Digital",
};

export const useUpinPayStore = create<UpinPayState>((set) => ({
  view: "form",
  setView: (view) => set({ view }),

  status: "idle",
  setStatus: (status) => set({ status }),

  paymentData: null,
  setPaymentData: (paymentData) => set({ paymentData }),

  customerInfo: defaultCustomerInfo,
  setCustomerInfo: (info) =>
    set((state) => ({ customerInfo: { ...state.customerInfo, ...info } })),

  amount: 10000,
  setAmount: (amount) => set({ amount }),

  selectedMethod: "QRIS",
  setSelectedMethod: (selectedMethod) => set({ selectedMethod }),

  isPolling: false,
  setIsPolling: (isPolling) => set({ isPolling }),

  error: null,
  setError: (error) => set({ error }),

  reset: () =>
    set({
      view: "form",
      status: "idle",
      paymentData: null,
      customerInfo: defaultCustomerInfo,
      amount: 10000,
      selectedMethod: "QRIS",
      isPolling: false,
      error: null,
    }),
}));
