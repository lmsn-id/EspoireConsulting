export interface PapiKostickRule {
  id: string;
  lockscreen: boolean;
  leavingpage: string;
  voucher: boolean;
  cs: string | null;
  oncam: boolean;
  timer: string | number | null;
}

export interface PapiKostickAnswerItem {
  id: number;
  answer: "a" | "b";
}

export interface PapiKostickDeviceInfo {
  userAgent: string;
  language: string;
  platform: string;
  screenSize: string;
  timezone: string;
}

export interface PapiKostickSubmitResult {
  success: boolean;
  message: string;
  nextTest?: {
    id: string;
    name: string;
    route: string;
    message: string;
  } | null;
}

export interface PapiKostickFormValues {
  answers: {
    value: "a" | "b" | null;
  }[];
}

export interface PapiKostickVoucherState {
  code: string;
  isValidating: boolean;
  isValid: boolean | null;
  message: string;
  voucherName: string | null;
  claimed: boolean;
}

export interface PapiKostickProps {
  rules: PapiKostickRule[];
  saveTestResults: (
    userId: string,
    sessionId: string,
    answers: PapiKostickAnswerItem[],
    timeSpent: number | null,
    deviceInfo: PapiKostickDeviceInfo,
    voucherCode?: string | null,
  ) => Promise<PapiKostickSubmitResult>;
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
