/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type ThemeStyle = 'ios' | 'android';

export interface PasswordBreakdown {
  dateStr: string; // e.g. "20260605"
  adderStr: string; // "12345678"
  stepSums: {
    digitIndex: number;
    colTop: number;
    colBottom: number;
    rawSum: number;
    extractedDigit: number;
  }[];
  intermediateDigits: string; // e.g. "32505273"
  totalSum: number; // e.g. 27
  lastDigit: number; // 7
  finalPassword: string; // "325052737"
}

export interface HistoryRecord {
  id: string;
  dateStr: string;
  password: string;
  timestamp: string;
  note?: string;
}
