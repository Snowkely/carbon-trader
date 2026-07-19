import React from 'react';
import { motion } from 'motion/react';
import { Shield, Sparkles, AlertOctagon, TrendingUp, HelpCircle } from 'lucide-react';
import { EventCard } from '../types';

interface CarbonEventCardProps {
  event: EventCard | null;
  className?: string;
}

export default function CarbonEventCard({ event, className = '' }: CarbonEventCardProps) {
  if (!event) {
    // Return the physical deck stack / placeholder card back
    return (
      <div className={`flex flex-col items-center justify-center ${className}`} id="event-deck-pile">
        <div className="relative w-48 h-64 rounded-2xl bg-gradient-to-br from-[#1e1512] to-[#2d1b15] p-3 shadow-[0_25px_50px_rgba(0,0,0,0.9)] border-[6px] border-amber-950 cursor-pointer group hover:scale-105 transition-all duration-300">
          {/* Deck card shadow layer stack effect */}
          <div className="absolute top-1.5 left-1.5 -right-1.5 -bottom-1.5 bg-[#140b09] rounded-2xl -z-10 shadow-lg border-b-2 border-r-2 border-amber-950/50"></div>
          <div className="absolute top-3 left-3 -right-3 -bottom-3 bg-[#0d0706] rounded-2xl -z-20 shadow-md"></div>

          <div className="w-full h-full border-2 border-amber-500/30 rounded-lg flex flex-col items-center justify-between p-4 bg-[#231512] texture-wood relative overflow-hidden">
            {/* Visual inner gold trim */}
            <div className="absolute inset-1 border border-amber-500/10 rounded pointer-events-none"></div>
            
            <div className="text-[10px] text-amber-500 font-mono tracking-widest uppercase font-black opacity-60">
              CARBON TRADER
            </div>
            
            {/* Logo insignia */}
            <div className="w-20 h-20 rounded-full border-4 border-amber-500/30 flex items-center justify-center relative bg-amber-950/20 shadow-inner">
              <div className="absolute w-14 h-14 rounded-full border border-amber-600/20 animate-ping opacity-10"></div>
              <Sparkles className="w-8 h-8 text-amber-500/60 group-hover:rotate-12 transition-transform duration-300" />
            </div>

            <div className="text-center">
              <span className="text-xs font-black uppercase text-amber-600 tracking-wider">事件卡叠 (DECK)</span>
              <p className="text-[9px] text-amber-700 font-mono mt-1 font-bold">待跨入下一年抽取</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const getTypeStyle = (type: string) => {
    switch (type) {
      case 'policy':
        return {
          headerBg: 'from-[#1e293b] to-[#0f172a]',
          border: 'border-blue-500/30',
          badgeText: '🏛️ 政策法案 (Policy)',
          badgeColor: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
          icon: <Shield className="w-5 h-5 text-blue-400" />,
        };
      case 'market':
        return {
          headerBg: 'from-[#2e2311] to-[#1a1306]',
          border: 'border-amber-500/30',
          badgeText: '📈 市场动向 (Market)',
          badgeColor: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
          icon: <TrendingUp className="w-5 h-5 text-amber-400" />,
        };
      case 'climate':
        return {
          headerBg: 'from-[#2d1b1b] to-[#180a0a]',
          border: 'border-rose-500/30',
          badgeText: '⛈️ 气候灾变 (Climate)',
          badgeColor: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
          icon: <AlertOctagon className="w-5 h-5 text-rose-400" />,
        };
      default:
        return {
          headerBg: 'from-slate-800 to-slate-900',
          border: 'border-slate-700',
          badgeText: '🌍 环境动能',
          badgeColor: 'bg-slate-700/50 text-slate-300',
          icon: <HelpCircle className="w-5 h-5 text-slate-400" />,
        };
    }
  };

  const style = getTypeStyle(event.type);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8, y: 50, rotate: -2 }}
      animate={{ opacity: 1, scale: 1, y: 0, rotate: 0 }}
      transition={{ type: "spring", stiffness: 100, damping: 15 }}
      className={`w-52 h-72 bg-[#f4ecd8] rounded-xl border-[6px] border-amber-950 shadow-[0_25px_50px_rgba(0,0,0,0.85)] flex flex-col overflow-hidden relative select-none group hover:-translate-y-2 hover:rotate-1 hover:shadow-[0_35px_60px_rgba(0,0,0,0.95)] transition-all duration-300 ${className}`}
      id={`event-card-${event.id}`}
    >
      {/* Decorative inner borders */}
      <div className="absolute inset-1.5 border border-amber-900/20 rounded-lg pointer-events-none -z-0"></div>

      {/* Header Banner */}
      <div className={`px-3 py-2 bg-gradient-to-r ${style.headerBg} border-b border-amber-900/30 relative text-center flex flex-col items-center justify-center`}>
        <span className={`text-[8px] font-black tracking-widest px-1.5 py-0.5 rounded border uppercase ${style.badgeColor}`}>
          {style.badgeText}
        </span>
        <h4 className="text-xs font-black text-slate-100 font-sans tracking-tight mt-1.5 leading-tight group-hover:scale-105 transition-transform duration-300">
          {event.name}
        </h4>
      </div>

      {/* Body Content */}
      <div className="flex-1 p-3.5 flex flex-col justify-between relative bg-[#fcf9f2] texture-paper">
        {/* Subtle watermark badge in the background */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.04]">
          {style.icon}
        </div>

        {/* Description */}
        <div className="relative">
          <span className="text-[8px] font-mono font-black text-amber-900/40 uppercase block tracking-wider mb-1">
            {event.id} | 现场局势背景
          </span>
          <p className="text-[10px] font-serif text-[#2c2c2c] leading-relaxed italic">
            「 {event.description} 」
          </p>
        </div>

        {/* Settle effect rule board */}
        <div className="bg-[#eddcb8] border-l-2 border-amber-800/60 p-2 rounded relative mt-2 shrink-0">
          <div className="text-[8px] font-bold text-amber-950 font-sans uppercase tracking-wider mb-0.5">
            🎯 阶段结算规则 (Effect)
          </div>
          <p className="text-[9px] font-semibold text-amber-900 leading-normal">
            {event.effectText}
          </p>
        </div>
      </div>
    </motion.div>
  );
}
