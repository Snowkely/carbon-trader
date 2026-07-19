import React from 'react';
import { motion } from 'motion/react';
import { 
  RotateCcw, 
  TrendingUp, 
  Globe, 
  Activity, 
  Zap, 
  Award,
  HelpCircle
} from 'lucide-react';
import { GameState } from '../types';
import AnimatedMetric from './AnimatedMetric';

interface CarbonHUDProps {
  gameState: GameState;
  onReset: () => void;
}

export default function CarbonHUD({ gameState, onReset }: CarbonHUDProps) {
  const getPhaseName = (phase: string) => {
    switch (phase) {
      case 'event_reveal':
        return '🌍 事件公布阶段 (Event)';
      case 'negotiation_trading':
        return '🤝 协商合作阶段 (Trade)';
      case 'secret_decision':
        return '📝 独立减排决策 (Secret)';
      case 'synchronous_settlement':
        return '⚡️ 项目同步结算 (Settling)';
      case 'carbon_market_settlement':
        return '📈 碳交易与税收结算 (Carbon)';
      case 'annual_report':
        return '📊 年度业绩盘点 (Report)';
      case 'game_over':
        return '🏆 游戏结束 (Game Over)';
      default:
        return '博弈进行中';
    }
  };

  return (
    <div 
      className="w-full bg-[#111827]/95 border-b-4 border-amber-600/40 px-6 py-3 shadow-[0_4px_20px_rgba(0,0,0,0.5)] relative z-40" 
      id="carbon-hud"
    >
      <div className="max-w-[95vw] mx-auto flex flex-col lg:flex-row items-center justify-between gap-4">
        {/* Title and Metadata */}
        <div className="flex items-center gap-3">
          <div className="bg-amber-500/10 p-1.5 rounded-lg border border-amber-500/30">
            <Globe className="w-6 h-6 text-amber-400 animate-spin-slow" />
          </div>
          <div>
            <h1 className="text-md font-black uppercase tracking-widest text-amber-400 flex items-center gap-1.5 font-sans">
              Carbon Trader <span className="text-amber-500/80 font-normal">| The Net-Zero Race</span>
            </h1>
            <p className="text-[10px] text-slate-400 font-mono">
              ROLE: {gameState.roles[gameState.playerRoleId]?.name.toUpperCase()}
            </p>
          </div>
        </div>

        {/* Core Global Market Conditions */}
        <div className="flex flex-wrap items-center justify-center gap-4 lg:gap-8 bg-slate-950/60 py-2 px-6 rounded-xl border border-slate-800">
          
          {/* Carbon Price */}
          <div className="text-center md:text-left flex items-center gap-2.5">
            <TrendingUp className="w-4 h-4 text-amber-400" />
            <div>
              <span className="text-[9px] text-slate-400 block font-bold uppercase tracking-wider">指导碳交易价</span>
              <div className="flex items-baseline gap-1 text-sm font-black text-amber-400">
                <span className="text-[10px] text-amber-500 font-bold">HK$</span>
                <AnimatedMetric value={gameState.carbonPrice} className="text-md" />
                <span className="text-[10px] text-slate-500 font-semibold font-sans">/ 吨</span>
              </div>
            </div>
          </div>

          <div className="hidden md:block h-6 w-px bg-slate-800"></div>

          {/* National Emissions Cap */}
          <div className="text-center md:text-left flex items-center gap-2.5">
            <Zap className="w-4 h-4 text-emerald-400" />
            <div>
              <span className="text-[9px] text-slate-400 block font-bold uppercase tracking-wider">碳配额总量上限</span>
              <div className="flex items-baseline gap-1 text-sm font-black text-emerald-400">
                <AnimatedMetric 
                  value={gameState.globalCarbonCap} 
                  formatter={(val) => val.toLocaleString()} 
                  className="text-md" 
                />
                <span className="text-[10px] text-slate-500 font-semibold font-sans">吨</span>
              </div>
            </div>
          </div>

          <div className="hidden md:block h-6 w-px bg-slate-800"></div>

          {/* Trading Index */}
          <div className="text-center md:text-left flex items-center gap-2.5">
            <Activity className="w-4 h-4 text-sky-400" />
            <div>
              <span className="text-[9px] text-slate-400 block font-bold uppercase tracking-wider">碳交易活跃指数</span>
              <div className="flex items-baseline gap-1 text-sm font-black text-sky-400">
                <AnimatedMetric value={gameState.marketActivity} unit="%" className="text-md" />
              </div>
            </div>
          </div>

          <div className="hidden md:block h-6 w-px bg-slate-800"></div>

          {/* Social Trust */}
          <div className="text-center md:text-left flex items-center gap-2.5">
            <Award className="w-4 h-4 text-purple-400" />
            <div>
              <span className="text-[9px] text-slate-400 block font-bold uppercase tracking-wider">公众环保信任度</span>
              <div className="flex items-baseline gap-1 text-sm font-black text-purple-400">
                <AnimatedMetric value={gameState.globalSocialTrust} unit="/100" className="text-md" />
              </div>
            </div>
          </div>

        </div>

        {/* Year, Phase & Reset */}
        <div className="flex items-center gap-3">
          <div className="bg-[#1e1b15]/90 border border-amber-500/40 px-3 py-1.5 rounded-lg flex flex-col items-center justify-center text-center">
            <span className="text-[8px] text-amber-500 font-black uppercase tracking-wider">YEAR</span>
            <span className="text-md font-black text-amber-400 leading-none">0{gameState.year}</span>
          </div>

          <div className="bg-slate-900 border border-slate-700 px-4 py-1.5 rounded-lg flex flex-col justify-center">
            <span className="text-[8px] text-slate-400 font-bold uppercase tracking-wider">当前博弈阶段</span>
            <span className="text-xs font-black text-slate-200 leading-none mt-0.5">{getPhaseName(gameState.currentPhase)}</span>
          </div>

          <button
            onClick={onReset}
            className="flex items-center justify-center p-2 rounded-lg bg-rose-950/40 hover:bg-rose-900 border border-rose-500/30 text-rose-300 transition-all hover:scale-105"
            title="退出对局"
            id="btn-hud-reset"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
