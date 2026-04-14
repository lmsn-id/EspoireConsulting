// src/types/intelligenzstrukturtest.ts

export interface IntelligenzStrukturTestRule {
  id: string;
  lockscreen: boolean;
  leavingpage: string;
  voucher: boolean;
  cs?: string | null;
  oncam: boolean;
  timer?: string | null;
}

export interface IntelligenzStrukturTestAnswerItem {
  id: number;
  answer: string;
}

export interface IntelligenzStrukturTestDeviceInfo {
  userAgent: string;
  language: string;
  platform: string;
  screenSize: string;
  timezone: string;
}

export interface IntelligenzStrukturTestSubmitResult {
  success: boolean;
  message: string;
  nextTest?: {
    id: string;
    name: string;
    route: string;
    message: string;
  };
}

export interface IntelligenzStrukturTestVoucherState {
  code: string;
  isValidating: boolean;
  isValid: boolean | null;
  message: string;
  voucherName: string | null;
  claimed: boolean;
}

export interface IntelligenzStrukturTestFormValues {
  answers: { value: string | null }[];
}

// Update props untuk client component
export interface IntelligenzStrukturTestProps {
  rules: IntelligenzStrukturTestRule[];
  saveTestResults: (
    sessionId: string,
    userId: string,
    answers: IntelligenzStrukturTestAnswerItem[],
    timeSpent: number | null,
    deviceInfo: IntelligenzStrukturTestDeviceInfo,
    voucherCode?: string | null,
  ) => Promise<IntelligenzStrukturTestSubmitResult>;
  validateVoucherCode: (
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
  claimVoucher: (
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
