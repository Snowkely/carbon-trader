import React from 'react';
import { motion } from 'motion/react';
import { Play, Flame, Coins, Zap, Award, Users, BookOpen, ShieldCheck } from 'lucide-react';
import { GameMode, RoleID } from '../types';
import { ROLE_DETAILS } from '../constants';

interface CarbonStartScreenProps {
  selectedRoleId: RoleID;
  onSelectRole: (roleId: RoleID) => void;
  gameMode: GameMode;
  onSelectMode: (mode: GameMode) => void;
  onLaunchGame: () => void;
}

export default function CarbonStartScreen({
  selectedRoleId,
  onSelectRole,
  gameMode,
  onSelectMode,
  onLaunchGame,
}: CarbonStartScreenProps) {
  const getRoleIcon = (roleId: RoleID) => {
    switch (roleId) {
      case 'manufacturer':
        return <Flame className="w-5 h-5 text-rose-400" />;
      case 'bank':
        return <Coins className="w-5 h-5 text-amber-400" />;
      case 'energy':
        return <ZapIcon className="w-5 h-5 text-sky-400" />;
      case 'esg_fund':
        return <Award className="w-5 h-5 text-emerald-400" />;
      case 'government':
        return <Users className="w-5 h-5 text-purple-400" />;
      case 'ngo_media':
        return <BookOpen className="w-5 h-5 text-teal-400" />;
    }
  };

  return (
    <div 
      className="min-h-[100dvh] w-full flex flex-col items-center justify-start py-4 px-3 sm:px-4 md:py-8 md:px-6 overflow-y-auto custom-scrollbar" 
      style={{
        backgroundColor: '#2b170f',
        backgroundImage: `
          radial-gradient(circle at 50% 50%, rgba(93, 64, 55, 0.4) 0%, rgba(15, 8, 6, 0.98) 100%),
          url('https://www.transparenttextures.com/patterns/wood-pattern.png')
        `,
        backgroundAttachment: 'fixed'
      }}
      id="carbon-start-screen"
    >
      {/* Wood-grain feel is powered by the custom inline background */}
      
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 30 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 80, damping: 15 }}
        className="w-full max-w-4xl bg-[#090f1d] border-2 border-amber-500/30 rounded-2xl shadow-[0_25px_60px_rgba(0,0,0,0.85)] overflow-hidden flex flex-col relative my-auto"
      >
        {/* Decorative thin inner gold frames typical of ESG game style */}
        <div className="absolute inset-1.5 border border-amber-500/10 rounded-xl pointer-events-none -z-0"></div>
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-amber-600 via-amber-400 to-amber-700" />

        {/* Header Title Board */}
        <div className="text-center pt-5 pb-4 px-5 md:pt-6 md:pb-5 bg-[#0c1428] border-b border-amber-500/20 flex flex-col items-center relative">
          <div className="absolute top-3 left-4 text-[9px] text-amber-500/40 font-mono tracking-widest uppercase select-none font-bold">
            CARBONBOARD v1.0
          </div>
          
          <div className="bg-amber-500/10 p-2.5 rounded-full border border-amber-500/30 mb-2 shadow-[0_0_15px_rgba(245,158,11,0.15)]">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-amber-400"
            >
              <circle cx="12" cy="12" r="10" />
              <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" />
              <path d="M2 12h20" />
            </svg>
          </div>
          
          <h1 className="text-xl sm:text-2xl md:text-3xl font-black uppercase tracking-[0.25em] text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-yellow-400 to-amber-500 font-sans filter drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]">
            CARBON TRADER
          </h1>
          <span className="text-[10px] text-amber-400/80 font-mono tracking-widest uppercase font-black mt-1.5 block">
            THE NET-ZERO RACE • 双碳战略博弈
          </span>
          <p className="text-[10.5px] text-slate-300 max-w-xl leading-relaxed mt-2.5 font-serif italic px-2">
            权衡财务利润与绿色转型。您将选定一方专属博弈席位，通过排放匹配、策略交易和减排行动，引导大局走入良性的零碳轨道。
          </p>
        </div>

        {/* Content Body Grid */}
        <div className="p-4 sm:p-5 md:p-6 flex flex-col gap-4 md:gap-5 bg-[#090f1d] relative z-10">
          
          {/* Section 1: Compact Board Seats Grid */}
          <div className="space-y-2.5">
            <label className="text-[11px] font-black uppercase tracking-wider text-amber-400/90 block flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
              第一步：选定您的董事会博弈席位 (Choose Table Seat)
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5 sm:gap-3">
              {(Object.keys(ROLE_DETAILS) as RoleID[]).map((rId) => {
                const details = ROLE_DETAILS[rId];
                const isSelected = selectedRoleId === rId;

                return (
                  <div
                    key={rId}
                    onClick={() => onSelectRole(rId)}
                    className={`rounded-xl border p-3.5 cursor-pointer relative overflow-hidden transition-all duration-200 flex flex-col justify-between min-h-[140px] md:h-[148px] ${
                      isSelected
                        ? 'bg-[#15233c] border-amber-500 shadow-[0_0_15px_rgba(245,158,11,0.2)] scale-[1.01] ring-1 ring-amber-400/35'
                        : 'bg-[#0b1323] border-slate-800 hover:border-amber-500/30 hover:bg-[#0d182e]'
                    }`}
                    id={`btn-role-${rId}`}
                  >
                    {/* Golden top bar for selected */}
                    {isSelected && (
                      <div className="absolute top-0 left-0 w-full h-1 bg-amber-400" />
                    )}

                    <div>
                      {/* Card Header */}
                      <div className="flex items-center gap-2 border-b border-slate-800/40 pb-2 mb-2">
                        <div className="p-1 bg-[#060b13] rounded-lg border border-slate-800">
                          {getRoleIcon(rId)}
                        </div>
                        <h3 className="text-xs font-black text-slate-100 truncate">
                          {details.chineseName}
                        </h3>
                      </div>

                      {/* Brief description */}
                      <p className="text-[10px] text-slate-400 leading-relaxed line-clamp-2">
                        {details.description}
                      </p>
                    </div>

                    {/* Compact stats preview or victory condition hint */}
                    <div className="mt-2 pt-2 border-t border-slate-800/40 flex justify-between items-center text-[9px] font-mono text-slate-500">
                      <span>初始资金: {rId === 'government' || rId === 'ngo_media' ? 'N/A' : rId === 'bank' ? '2000万' : rId === 'manufacturer' ? '800万' : rId === 'energy' ? '1000万' : '1500万'}</span>
                      <span className="text-amber-500/80 font-sans font-bold">查看详情 &rarr;</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Grid layout for Mode & Rules & Launcher */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-5 mt-1">
            
            {/* Left side: Mode Config & Rule Checklist */}
            <div className="md:col-span-8 space-y-3 md:space-y-4">
              <div className="space-y-2">
                <label className="text-[11px] font-black uppercase tracking-wider text-amber-400/90 block">
                  第二步：配置大盘博弈时长 (Duration)
                </label>
                
                <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                  <button
                    onClick={() => onSelectMode('quick')}
                    className={`py-2.5 px-3 md:py-3 md:px-4 rounded-xl border text-[11px] font-black uppercase tracking-wider transition-all duration-200 flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
                      gameMode === 'quick'
                        ? 'bg-amber-500/10 border-amber-500 text-amber-400 font-bold shadow-[0_0_12px_rgba(245,158,11,0.15)]'
                        : 'bg-[#0b1323] border-slate-800 text-slate-400 hover:bg-[#0d182e] hover:text-slate-300'
                    }`}
                    id="btn-mode-quick"
                  >
                    <span>新手速穿模式</span>
                    <span className="text-[9px] font-medium opacity-60">2 个博弈年度 (Quick)</span>
                  </button>

                  <button
                    onClick={() => onSelectMode('standard')}
                    className={`py-2.5 px-3 md:py-3 md:px-4 rounded-xl border text-[11px] font-black uppercase tracking-wider transition-all duration-200 flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
                      gameMode === 'standard'
                        ? 'bg-amber-500/10 border-amber-500 text-amber-400 font-bold shadow-[0_0_12px_rgba(245,158,11,0.15)]'
                        : 'bg-[#0b1323] border-slate-800 text-slate-400 hover:bg-[#0d182e] hover:text-slate-300'
                    }`}
                    id="btn-mode-standard"
                  >
                    <span>标准大盘模式</span>
                    <span className="text-[9px] font-medium opacity-60">3 个博弈年度 (Standard)</span>
                  </button>
                </div>
              </div>

              {/* Quick Rule Panel */}
              <div className="bg-[#0b1323] border border-slate-800 p-3.5 md:p-4 rounded-xl space-y-2">
                <div className="flex items-center gap-2 border-b border-slate-800/60 pb-2">
                  <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
                  <h4 className="text-[10px] font-black text-slate-200 uppercase tracking-wider">
                    核算大纲与法案指南 (Guidelines)
                  </h4>
                </div>

                <ul className="text-[9.5px] text-slate-400 space-y-1.5 list-none font-sans leading-relaxed">
                  <li className="flex items-start gap-1.5">
                    <span className="text-amber-500 font-bold">•</span>
                    <span><strong className="text-amber-400">资金口径统一：</strong>1 资金单元 = HK$1万。如制造商初始 800 代表 HK$800万。</span>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <span className="text-amber-500 font-bold">•</span>
                    <span><strong className="text-amber-400">碳价限额浮动：</strong>根据大盘每年的碳盈缺供需浮动，价格卡死在 100~800 HK$/吨之间。</span>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <span className="text-amber-500 font-bold">•</span>
                    <span><strong className="text-amber-400">碳税罚单惩罚：</strong>超标未补足配额者需被课以实际排放 * 当前碳价 * 0.1 惩罚性重税。</span>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <span className="text-amber-500 font-bold">•</span>
                    <span><strong className="text-amber-400">评级与红线：</strong>综合评级 90 分以上为 AAA 巅峰，40 分以下面临红线直接出局。</span>
                  </li>
                </ul>
              </div>
            </div>

            {/* Right side: Selected Role Victory Panel & Launcher */}
            <div className="md:col-span-4 flex flex-col justify-between bg-[#0b1323] border border-slate-800 p-3.5 md:p-4 rounded-xl relative overflow-hidden">
              <div className="space-y-3 flex-1 flex flex-col justify-between">
                <div>
                  <h4 className="text-[10px] font-black text-slate-300 uppercase tracking-wider border-b border-slate-800 pb-1.5 mb-2 flex items-center gap-1.5">
                    {getRoleIcon(selectedRoleId)}
                    <span>已选席位胜出要求</span>
                  </h4>
                  <ul className="space-y-1.5">
                    {ROLE_DETAILS[selectedRoleId].victoryConditions.map((cond, index) => (
                      <li key={index} className="text-[9px] text-slate-300 flex items-start gap-1">
                        <span className="text-emerald-500 font-bold">•</span>
                        <span>{cond}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="border-t border-slate-800 pt-2 mt-3">
                  <h4 className="text-[10px] font-black text-rose-500/90 uppercase tracking-wider mb-1.5">
                    🚨 已选席位败北红线
                  </h4>
                  <ul className="space-y-1">
                    {ROLE_DETAILS[selectedRoleId].defeatConditions.map((cond, index) => (
                      <li key={index} className="text-[9px] text-slate-400 flex items-start gap-1">
                        <span className="text-rose-500/80 font-bold">•</span>
                        <span>{cond}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Large Gold Launcher Trigger */}
              <button
                onClick={onLaunchGame}
                className="w-full mt-3 md:mt-4 flex items-center justify-center gap-1.5 bg-gradient-to-r from-yellow-400 via-amber-400 to-yellow-500 text-slate-950 font-black uppercase tracking-wider text-[11px] py-3 md:py-3.5 rounded-xl transition-all duration-150 hover:brightness-105 hover:-translate-y-0.5 active:translate-y-0.5 border-b-4 border-amber-700 shadow-[0_4px_12px_rgba(245,158,11,0.2)] cursor-pointer"
                id="btn-launch-game"
              >
                <Play className="w-3.5 h-3.5 fill-current shrink-0" />
                <span>开始对局</span>
              </button>
            </div>

          </div>

        </div>
      </motion.div>
    </div>
  );
}

// Inline fallback ZapIcon for standard Lucide Zap
function ZapIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z" />
    </svg>
  );
}
