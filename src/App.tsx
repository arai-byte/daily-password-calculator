/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Component, ErrorInfo, ReactNode } from 'react';
import MainAppView from './components/MainAppView';
import { recoverAndReload } from './pwa';

interface ErrorBoundaryProps {
  children?: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
}

class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  override state: ErrorBoundaryState = {
    hasError: false
  };

  public static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  override componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  private handleClearCacheAndReload = async () => {
    // Clears only this app's caches / service worker (other apps are not affected)
    await recoverAndReload();
  };

  override render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center p-6 text-center">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-sm w-full space-y-4 shadow-2xl">
            <div className="text-3xl">⚠️</div>
            <h2 className="text-base font-bold">画面の読み込みで問題が発生しました</h2>
            <p className="text-xs text-slate-400">
              古いキャッシュが影響している可能性があります。下のボタンを押してアプリをリフレッシュしてください。
            </p>
            <button
              onClick={this.handleClearCacheAndReload}
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 rounded-xl font-bold text-xs transition-all active:scale-95"
            >
              キャッシュを削除して再読み込み
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default function App() {
  return (
    <ErrorBoundary>
      <div className="w-full min-h-screen bg-slate-950 flex items-center justify-center p-2 sm:p-4">
        <MainAppView />
      </div>
    </ErrorBoundary>
  );
}
