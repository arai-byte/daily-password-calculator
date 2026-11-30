/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { PasswordBreakdown } from '../types';

export function calculatePassword(date: Date): PasswordBreakdown {
  const yyyy = date.getFullYear().toString();
  const mm = (date.getMonth() + 1).toString().padStart(2, '0');
  const dd = date.getDate().toString().padStart(2, '0');
  const dateStr = `${yyyy}${mm}${dd}`;

  const adderStr = '12345678';
  const stepSums = [];
  let intermediateDigits = '';

  for (let i = 0; i < 8; i++) {
    const colTop = parseInt(dateStr[i], 10) || 0;
    const colBottom = parseInt(adderStr[i], 10) || 0;
    const rawSum = colTop + colBottom;
    // 2桁になるものは1の位（1桁目の数字）を抽出します
    const extractedDigit = rawSum % 10;

    stepSums.push({
      digitIndex: i,
      colTop,
      colBottom,
      rawSum,
      extractedDigit,
    });

    intermediateDigits += extractedDigit.toString();
  }

  let totalSum = 0;
  for (let i = 0; i < 8; i++) {
    totalSum += stepSums[i].extractedDigit;
  }

  const lastDigit = totalSum % 10;
  const finalPassword = `${intermediateDigits}${lastDigit}`;

  return {
    dateStr,
    adderStr,
    stepSums,
    intermediateDigits,
    totalSum,
    lastDigit,
    finalPassword,
  };
}

/**
 * Formats a YYYYMMDD string to a user-friendly format: YYYY年MM月DD日
 */
export function formatDateString(dateStr: string): string {
  if (dateStr.length !== 8) return dateStr;
  const y = dateStr.substring(0, 4);
  const m = dateStr.substring(4, 6);
  const d = dateStr.substring(6, 8);
  return `${y}年${parseInt(m, 10)}月${parseInt(d, 10)}日`;
}
