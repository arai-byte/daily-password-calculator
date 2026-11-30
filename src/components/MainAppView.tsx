/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Calendar, Keyboard, RotateCw } from 'lucide-react';
import { calculatePassword } from '../utils/calculator';
import { PasswordBreakdown } from '../types';
import { updateAndReload } from '../pwa';

export default function MainAppView() {
  // Get initial today's date string format: YYYYMMDD
  const getTodayStr = () => {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const date = String(d.getDate()).padStart(2, '0');
    return `${y}${m}${date}`;
  };

  const [dateInput, setDateInput] = useState(getTodayStr());
  const [displayedDate, setDisplayedDate] = useState('');
  const [calculatedPassword, setCalculatedPassword] = useState('');
  const [inputError, setInputError] = useState('');

  // Auto calculate on mount for today's default view
  useEffect(() => {
    handleCalculate(getTodayStr());
  }, []);

  // Validate and parse password from chosen YYYYMMDD string
  const handleCalculate = (targetStr: string) => {
    const cleanNum = targetStr.replace(/\D/g, '');
    if (cleanNum.length !== 8) {
      setInputError('日付は8桁の数字（例: 20260605）で入力してください');
      return;
    }

    const year = parseInt(cleanNum.substring(0, 4), 10);
    const month = parseInt(cleanNum.substring(4, 6), 10) - 1;
    const day = parseInt(cleanNum.substring(6, 8), 10);

    const parsedDate = new Date(year, month, day);

    // Validate if it is a real calendar date
    if (
      parsedDate.getFullYear() === year &&
      parsedDate.getMonth() === month &&
      parsedDate.getDate() === day
    ) {
      const breakdown = calculatePassword(parsedDate);
      setCalculatedPassword(breakdown.finalPassword);
      setDisplayedDate(`${year}年${month + 1}月${day}日`);
      setInputError('');
    } else {
      setInputError('存在する有効な日付を入力してください（例: 20260605）');
    }
  };

  // Convert "YYYYMMDD" to "YYYY-MM-DD" for native HTML date picker placeholder
  const getYYYYMMDDForPicker = () => {
    if (dateInput.length !== 8) return '';
    const y = dateInput.substring(0, 4);
    const m = dateInput.substring(4, 6);
    const d = dateInput.substring(6, 8);
    return `${y}-${m}-${d}`;
  };

  // Sync native date-picker input to state
  const handleDatePickerChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.value) {
      const parts = e.target.value.split('-');
      if (parts.length === 3) {
        const cleanFormat = `${parts[0]}${parts[1]}${parts[2]}`;
        setDateInput(cleanFormat);
        setInputError('');
      }
    }
  };

  // Mask user input to numbers and max length of 8
  const handleTextInputChange = (val: string) => {
    const numericVal = val.replace(/\D/g, '').slice(0, 8);
    setDateInput(numericVal);
    setInputError('');
  };

  return (
    <div 
      id="calculator-card" 
      className="w-full max-w-sm mx-auto bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-6 shadow-2xl text-slate-100"
    >
      {/* App Header */}
      <header className="text-center space-y-1">
        <h1 className="text-lg font-extrabold tracking-tight text-white">
          🗝️ 日替わりパスワード計算機
        </h1>
        <p className="text-[11px] text-slate-400">日付に対応したパスワードを即座に算出します</p>
      </header>

      {/* 2. Target Date Changer Control Container */}
      <section className="space-y-4 bg-slate-950/50 p-4 rounded-2xl border border-white/5">
        
        {/* Manual numeric typing */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-400 flex items-center gap-1.5">
            <Keyboard className="w-4 h-4 text-indigo-400" />
            日付を手動で入力する
          </label>
          <input
            id="date-numeric-input"
            type="text"
            pattern="[0-9]*"
            inputMode="numeric"
            value={dateInput}
            onChange={(e) => handleTextInputChange(e.target.value)}
            placeholder="例: 20260605"
            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-base font-mono font-bold text-center text-indigo-300 focus:outline-none focus:border-indigo-500 transition-all shadow-inner"
          />
        </div>

        {/* Separator */}
        <div className="relative flex py-1 items-center">
          <div className="flex-grow border-t border-slate-800"></div>
          <span className="flex-shrink mx-3 text-[10px] text-slate-650 font-bold uppercase tracking-wider">or</span>
          <div className="flex-grow border-t border-slate-800"></div>
        </div>

        {/* Clear Calendar Picker Button with label text */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-400 flex items-center gap-1.5">
            <Calendar className="w-4 h-4 text-indigo-400" />
            カレンダーから日付を選ぶ
          </label>
          <div className="relative w-full bg-slate-805 hover:bg-slate-800 border border-slate-700/60 rounded-xl flex items-center justify-center py-2.5 transition-all cursor-pointer shadow-sm active:scale-[0.99]">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-200">
              <Calendar className="w-4 h-4 text-indigo-400" />
              <span>カレンダーを起動して選択</span>
            </div>
            <input
              id="native-calendar-picker"
              type="date"
              value={getYYYYMMDDForPicker()}
              onChange={handleDatePickerChange}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
          </div>
        </div>

        {/* Dynamic warning state helper */}
        {inputError ? (
          <p className="text-[10px] text-amber-500 font-semibold text-center mt-1">
            ⚠ {inputError}
          </p>
        ) : (
          <p className="text-[10px] text-slate-500 text-center">
            8桁の数字を入力するか、カレンダーから選べます。
          </p>
        )}
      </section>

      {/* 3. Designated Tapping Date Password Calculator Action Button */}
      <section className="py-1">
        <button
          id="calculate-trigger-btn"
          onClick={() => handleCalculate(dateInput)}
          disabled={dateInput.length !== 8}
          className={`w-full py-3.5 px-4 rounded-xl font-bold text-sm tracking-wide transition-all shadow-lg text-center cursor-pointer flex items-center justify-center gap-2 ${
            dateInput.length === 8 
              ? 'bg-indigo-600 hover:bg-indigo-500 active:scale-[0.98] text-white shadow-indigo-950/50' 
              : 'bg-slate-800 text-slate-500 cursor-not-allowed shadow-none'
          }`}
        >
          <span>{dateInput ? `${dateInput} のパスワード算出` : 'パスワード算出'}</span>
        </button>
      </section>

      {/* 4. Password One-line output screen (Avoid clipping and wrap style) */}
      {calculatedPassword && !inputError && (
        <section 
          id="password-result-box" 
          className="bg-slate-950 border border-indigo-500/30 rounded-2xl p-4 text-center select-all relative overflow-hidden"
        >
          <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
            {displayedDate} の生成結果
          </div>
          
          {/* Output guaranteed to be cleanly rendered in a single, un-clipped line */}
          <div className="font-mono text-3xl sm:text-4xl font-black text-emerald-400 tracking-wider py-1 truncate select-all">
            {calculatedPassword}
          </div>
        </section>
      )}

      {/* Humble simple applet footer with cache refresh helper */}
      <footer className="flex flex-col items-center gap-1.5 pt-2 border-t border-slate-800/80">
        <div className="text-[10px] text-slate-500">
          日替わりパスワード計算機 (100% オフライン算出)
        </div>
        <button
          onClick={updateAndReload}
          className="text-[10px] text-slate-500 hover:text-indigo-400 flex items-center gap-1 transition-colors py-0.5 px-2 rounded hover:bg-slate-800/50"
          title="最新版に更新"
        >
          <RotateCw className="w-2.5 h-2.5" />
          <span>画面更新 / 最新化</span>
        </button>
      </footer>
    </div>
  );
}
