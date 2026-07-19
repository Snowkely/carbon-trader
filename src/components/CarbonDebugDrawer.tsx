import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Terminal, X, Code, Copy, Check, ShieldAlert } from 'lucide-react';
import { GameState } from '../types';

interface CarbonDebugDrawerProps {
  gameState: GameState;
  showJsonState: boolean;
  onToggle: () => void;
}

export default function CarbonDebugDrawer({
  gameState,
  showJsonState,
  onToggle,
}: CarbonDebugDrawerProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(JSON.stringify(gameState, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <>
      {/* Floating brass debug toggle button */}
      <button
        onClick={onToggle}
        className="fixed bottom-6 right-6 z-40 bg-[#1e293b] hover:bg-[#334155] text-amber-400 border-2 border-amber-500/50 hover:border-amber-400 p-3.5 rounded-full shadow-[0_4px_15px_rgba(0,0,0,0.5)] flex items-center justify-center transition-all duration-200 active:scale-95"
        title="打开开发者调试面板"
        id="btn-debug-toggle"
      >
        <Terminal className="w-5 h-5" />
      </button>

      {/* Drawer overlay & content */}
      <AnimatePresence>
        {showJsonState && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={onToggle}
              className="fixed inset-0 bg-slate-950/80 z-40"
            />

            {/* Panel */}
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'tween', duration: 0.3 }}
              className="fixed right-0 top-0 bottom-0 w-full max-w-lg bg-[#0b0f19] border-l border-slate-800 z-50 shadow-[0_-10px_40px_rgba(0,0,0,0.8)] flex flex-col overflow-hidden"
              id="debug-panel-drawer"
            >
              {/* Header */}
              <div className="bg-[#0f172a] px-6 py-4 border-b border-slate-800 flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <Terminal className="w-4 h-4 text-amber-400" />
                  <span className="text-xs font-black uppercase tracking-widest text-slate-100 font-sans">
                    开发者双碳引擎核算监控面板 (DEBUG)
                  </span>
                </div>
                <button
                  onClick={onToggle}
                  className="p-1 rounded bg-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-700 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Instructions */}
              <div className="bg-amber-950/20 border-b border-slate-800/60 p-4 text-[10.5px] leading-relaxed text-slate-400">
                <div className="flex items-center gap-1.5 text-amber-400 font-bold mb-1">
                  <ShieldAlert className="w-3.5 h-3.5" />
                  <span>核心数值监视说明：</span>
                </div>
                在此可以实时盘查当前年度大局中所有的决策链条、碳价浮动及各方隐藏属性。所有资金流转、排放削减、漂绿标记均由 pure state 驱动计算，并可在前端沙盒中同步响应。
              </div>

              {/* JSON code screen */}
              <div className="flex-1 p-4 overflow-y-auto font-mono text-[11px] text-emerald-400 bg-slate-950/80 select-text leading-relaxed custom-scrollbar relative">
                {/* Copy button */}
                <button
                  onClick={handleCopy}
                  className="absolute top-4 right-4 bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-850 p-2 rounded flex items-center gap-1.5 transition-colors"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? '已复制' : '复制 JSON'}</span>
                </button>

                <pre className="whitespace-pre-wrap select-text">
                  {JSON.stringify(gameState, null, 2)}
                </pre>
              </div>

              {/* Footer */}
              <div className="bg-slate-950 p-4 border-t border-slate-900 text-center text-[10px] text-slate-500 font-sans">
                Carbon Trader Engine Debug Shell v1.0.0
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
