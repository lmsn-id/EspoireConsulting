// src/types/minatbakat.ts

// Tipe untuk aturan psikotes
export interface MinatBakatRule {
  id: string;
  lockscreen: boolean;
  leavingpage: string;
  voucher: boolean;
  cs: string | null;
  oncam: boolean;
  timer: string | number | null;
}

// Tipe untuk jawaban
export interface MinatBakatAnswerItem {
  id: number;
  answer: "yes" | "no";
}

// Tipe untuk informasi device
export interface MinatBakatDeviceInfo {
  userAgent: string;
  language: string;
  platform: string;
  screenSize: string;
  timezone: string;
}

// Tipe untuk hasil submit
export interface MinatBakatSubmitResult {
  success: boolean;
  message: string;
  nextTest?: {
    id: string;
    name: string;
    route: string;
    message: string;
  } | null;
}

// Tipe untuk form values
export interface MinatBakatFormValues {
  answers: {
    value: "yes" | "no" | null;
  }[];
}

// Tipe untuk state voucher
export interface MinatBakatVoucherState {
  code: string;
  isValidating: boolean;
  isValid: boolean | null;
  message: string;
  voucherName: string | null;
  claimed: boolean;
}

// Props untuk komponen MinatBakat
export interface MinatBakatProps {
  rules: MinatBakatRule[];
  saveTestResults: (
    userId: string,
    sessionId: string,
    answers: MinatBakatAnswerItem[],
    timeSpent: number | null,
    deviceInfo: MinatBakatDeviceInfo,
    voucherCode?: string | null,
  ) => Promise<MinatBakatSubmitResult>;
  validateVoucherCode?: (
    code: string,
    userId: string,
    sessionId: string,
  ) => Promise<{
    valid: boolean;
    message: string;
    canProceed: boolean;
    voucherName?: string;
    existingProgress?: any;
    nextTests?: Array<{ id: string; name: string; route: string }>;
  }>;
  claimVoucher?: (
    code: string,
    userId: string,
    sessionId: string,
  ) => Promise<{ success: boolean; message: string }>;
  urlVoucherCode?: string;
  psikotesId?: string;
  psikotesName?: string;
  userId: string;
  sessionId: string;
}

// Interface untuk data voucher psikotes
export interface VoucherPsikotesStatus {
  id: string;
  name: string;
  used: boolean;
  usedAt: string | null;
  userId?: string;
  sessionId?: string;
  route?: string;
}
