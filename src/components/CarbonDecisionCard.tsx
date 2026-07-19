import React from 'react';
import { motion } from 'motion/react';
import { Check, ShieldAlert, Coins, HelpCircle, Leaf, Database, Users } from 'lucide-react';
import { DecisionCard, DecisionOption } from '../types';

interface CarbonDecisionCardProps {
  decisionCard: DecisionCard | null;
  selectedOptionId: string | undefined;
  isAI: boolean;
  isPhaseSecretDecision: boolean;
  onApplyOption: (optionId: string) => void;
  className?: string;
  currentEventId?: string;
}

export default function CarbonDecisionCard({
  decisionCard,
  selectedOptionId,
  isAI,
  isPhaseSecretDecision,
  onApplyOption,
  className = '',
  currentEventId,
}: CarbonDecisionCardProps) {
  if (!decisionCard) {
    return (
      <div className={`flex flex-col items-center justify-center p-6 text-center border-2 border-dashed border-slate-800 rounded-2xl bg-slate-950/20 text-slate-500 font-mono text-xs ${className}`}>
        <p>本年未分配到主动减排行动决策卡</p>
        <span className="text-[10px] text-slate-600 mt-1">您可在此阶段推进多方商讨与席位合作。</span>
      </div>
    );
  }

  const getCategoryStyles = (category: string) => {
    switch (category) {
      case 'energy':
        return {
          bg: 'border-emerald-600/30 text-emerald-700 bg-emerald-500/10',
          icon: <Leaf className="w-4 h-4 text-emerald-600" />,
          label: '能源转型 (Energy)',
        };
      case 'finance':
        return {
          bg: 'border-amber-600/30 text-amber-700 bg-amber-500/10',
          icon: <Coins className="w-4 h-4 text-amber-600" />,
          label: '绿色金融 (Finance)',
        };
      case 'supply_chain':
        return {
          bg: 'border-sky-600/30 text-sky-700 bg-sky-500/10',
          icon: <Database className="w-4 h-4 text-sky-600" />,
          label: '供应链能效 (Supply)',
        };
      case 'social':
        return {
          bg: 'border-teal-600/30 text-teal-700 bg-teal-500/10',
          icon: <Users className="w-4 h-4 text-teal-600" />,
          label: '社会责任 (Social)',
        };
      case 'governance':
        return {
          bg: 'border-purple-600/30 text-purple-700 bg-purple-500/10',
          icon: <ShieldAlert className="w-4 h-4 text-purple-600" />,
          label: '合规治理 (Govern)',
        };
      default:
        return {
          bg: 'border-slate-600 text-slate-700 bg-slate-100',
          icon: <HelpCircle className="w-4 h-4 text-slate-600" />,
          label: '常规战略 (General)',
        };
    }
  };

  const catStyle = getCategoryStyles(decisionCard.category);

  // Apply discount calculations
  const getDiscountedCost = (option: DecisionOption) => {
    let cost = option.cost;
    if (currentEventId === 'EV-P03' && (decisionCard.category === 'energy' || decisionCard.category === 'supply_chain')) {
      return { original: cost, final: Math.round(cost * 0.7) };
    }
    if (currentEventId === 'EV-M02' && (decisionCard.category === 'energy' || decisionCard.id === 'DC-F08')) {
      return { original: cost, final: Math.round(cost * 0.75) };
    }
    return { original: cost, final: cost };
  };

  const hasSubmitted = !!selectedOptionId;

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className={`w-full bg-[#fdfaf2] rounded-2xl border-[6px] border-amber-950 shadow-[0_25px_50px_rgba(0,0,0,0.85)] p-5 relative overflow-hidden flex flex-col select-none ${className}`}
      id={`decision-directive-${decisionCard.id}`}
    >
      {/* Visual board stack border */}
      <div className="absolute inset-1 border-2 border-amber-900/15 rounded-xl pointer-events-none"></div>
      <div className="absolute inset-2 border border-amber-900/5 rounded-lg pointer-events-none"></div>

      {/* Submitted Wax Seal Effect */}
      {hasSubmitted && (
        <div className="absolute top-4 right-4 z-20 pointer-events-none rotate-12 bg-red-850 border-2 border-red-950 px-3.5 py-1 text-red-100 text-[10px] font-black tracking-widest uppercase rounded shadow-[0_4px_10px_rgba(0,0,0,0.3)] flex items-center gap-1.5 animate-bounce">
          <Check className="w-3.5 h-3.5 stroke-[3.5]" />
          <span>WAX SEAL • 已签署</span>
        </div>
      )}

      {/* Header Info */}
      <div className="flex justify-between items-center border-b border-amber-900/20 pb-3 mb-4">
        <div>
          <span className="text-[9px] font-mono font-black text-amber-900/50 uppercase block tracking-wider">
            DECISION INSTRUCTION • {decisionCard.id}
          </span>
          <h3 className="text-md font-black text-[#1c1c1c] mt-0.5">
            {decisionCard.name}
          </h3>
        </div>

        {/* Category Label */}
        <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full border-2 text-[9px] font-black uppercase tracking-wider shadow-sm ${catStyle.bg}`}>
          {catStyle.icon}
          <span>{catStyle.label}</span>
        </div>
      </div>

      {/* Content description or prompt */}
      <p className="text-[11px] font-serif text-[#2c2c2c] leading-relaxed italic mb-4 bg-amber-950/5 p-3 rounded-xl border border-amber-900/10 shadow-inner">
        作为代表，请审慎研判本年度可行性方案：决策资本支出由各方资金统筹，减排因子、ESG积分变动与商业声誉将计入大盘，并在项目结算阶段进行统算。
      </p>

      {/* Choices List */}
      <div className="space-y-2.5 flex-1 relative z-10">
        {decisionCard.options.map((opt) => {
          const isSelected = selectedOptionId === opt.id;
          const { original, final } = getDiscountedCost(opt);
          const hasDiscount = final < original;

          const isClickable = !isAI && isPhaseSecretDecision && !hasSubmitted;

          return (
            <button
              key={opt.id}
              disabled={!isClickable}
              onClick={() => onApplyOption(opt.id)}
              className={`w-full text-left p-4 rounded-xl border-2 transition-all duration-250 relative group flex flex-col justify-between items-start gap-1.5 ${
                isSelected
                  ? 'bg-amber-900/10 border-amber-800 text-slate-900 shadow-inner ring-1 ring-amber-700/20'
                  : isClickable
                  ? 'bg-white border-slate-200 hover:border-amber-700 hover:scale-[1.01] shadow-[0_2px_4px_rgba(0,0,0,0.05)] hover:shadow-[0_4px_12px_rgba(139,94,60,0.15)] cursor-pointer'
                  : 'bg-white/40 border-slate-100 text-slate-400 cursor-not-allowed'
              }`}
            >
              <div className="w-full flex justify-between items-start gap-4">
                <div>
                  <div className="text-xs font-black flex items-center gap-2 text-[#111111]">
                    <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] tracking-tight shrink-0 font-bold ${
                      isSelected ? 'bg-amber-800 text-white' : 'bg-slate-200 text-slate-700'
                    }`}>
                      {opt.id}
                    </span>
                    <span className="font-sans font-black">{opt.name}</span>
                  </div>
                  <p className={`text-[10.5px] mt-1.5 font-sans leading-relaxed ${isSelected ? 'text-[#1a120b] font-medium' : 'text-slate-600'}`}>
                    {opt.effectText}
                  </p>
                </div>

                {/* Price tag */}
                <div className="shrink-0 flex flex-col items-end">
                  <div className="flex items-center gap-1.5 bg-amber-950/5 px-2.5 py-0.5 rounded border border-amber-900/10">
                    <span className="text-[10px] font-black text-amber-800 font-mono">
                      {final > 0 ? `-${final}万` : '免费'}
                    </span>
                    {hasDiscount && (
                      <span className="text-[8px] font-mono line-through text-slate-400">
                        -{original}万
                      </span>
                    )}
                  </div>
                  {opt.greenwashingRisk && (
                    <span className="text-[8px] font-black text-rose-600 mt-1.5 uppercase tracking-wider flex items-center gap-0.5 animate-pulse">
                      ⚠️ 漂绿风险
                    </span>
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Submitter details at footer */}
      {isAI && (
        <div className="mt-4 border-t border-amber-900/10 pt-3 text-center text-[10px] text-amber-900/60 font-mono font-bold">
          {hasSubmitted ? `⚡️ AI决策已部署：选择项 ${selectedOptionId}` : '🤝 AI正在研判局势并组织多方合规博弈...'}
        </div>
      )}
      {!isAI && !hasSubmitted && isPhaseSecretDecision && (
        <div className="mt-4 border-t border-amber-900/10 pt-3 text-center text-[10.5px] text-amber-800 font-sans font-bold animate-pulse">
          👉 请点击上方卡牌选项，签署并盖章提交您的年度减排决策。
        </div>
      )}
    </motion.div>
  );
}
