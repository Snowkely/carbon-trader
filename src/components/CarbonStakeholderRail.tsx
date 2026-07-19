import React from 'react';
import { motion } from 'motion/react';
import { 
  User, 
  CheckCircle, 
  ShieldAlert, 
  Coins, 
  Flame, 
  CloudRain, 
  Award,
  Zap
} from 'lucide-react';
import { GameState, RoleID } from '../types';
import { ROLE_DETAILS } from '../constants';
import { calculateESGScore, getESGRating } from '../services/gameEngine';

interface CarbonStakeholderRailProps {
  gameState: GameState;
  activeTargetId: RoleID;
  onSelectTarget: (id: RoleID) => void;
}

export default function CarbonStakeholderRail({
  gameState,
  activeTargetId,
  onSelectTarget,
}: CarbonStakeholderRailProps) {
  const [isExpanded, setIsExpanded] = React.useState(false);
  
  const getRoleIcon = (roleId: RoleID) => {
    switch (roleId) {
      case 'manufacturer':
        return <Flame className="w-4 h-4 text-rose-400" />;
      case 'bank':
        return <Coins className="w-4 h-4 text-amber-400" />;
      case 'energy':
        return <ZapIcon className="w-4 h-4 text-sky-400" />;
      case 'esg_fund':
        return <Award className="w-4 h-4 text-emerald-400" />;
      case 'government':
        return <CloudRain className="w-4 h-4 text-purple-400" />;
      case 'ngo_media':
        return <User className="w-4 h-4 text-teal-400" />;
    }
  };

  const getAbbrev = (roleId: RoleID) => {
    switch (roleId) {
      case 'manufacturer': return '制造';
      case 'bank': return '银行';
      case 'energy': return '能源';
      case 'esg_fund': return '基金';
      case 'government': return '政府';
      case 'ngo_media': return '媒体';
    }
  };

  const selectedRole = gameState.roles[activeTargetId];
  const selectedDetails = ROLE_DETAILS[activeTargetId];
  const selectedScore = calculateESGScore(selectedRole.esgE, selectedRole.esgS, selectedRole.esgG);
  const selectedRating = getESGRating(selectedScore);
  const isSelectedDefeated = gameState.defeatedIds[activeTargetId];

  return (
    <div className="flex flex-col gap-4 w-full" id="stakeholder-compact-rail">
      {/* 1. Header label */}
      <div className="flex justify-between items-center px-1">
        <h2 className="text-xs font-black uppercase tracking-widest text-amber-400 flex items-center gap-1.5">
          <User className="w-3.5 h-3.5" />
          角色席位 (Table Seats)
        </h2>
        <span className="text-[8.5px] bg-amber-500/10 border border-amber-500/20 text-amber-400 px-1.5 py-0.2 rounded font-mono font-bold">
          6 SEATS
        </span>
      </div>

      {/* 2. Horizontal or Grid list of compact tokens/chips */}
      <div className="grid grid-cols-6 lg:grid-cols-3 gap-2 bg-[#060b14]/50 border border-slate-800/60 p-2 rounded-xl">
        {(Object.keys(gameState.roles) as RoleID[]).map((rId) => {
          const r = gameState.roles[rId];
          const score = calculateESGScore(r.esgE, r.esgS, r.esgG);
          const rating = getESGRating(score);
          const isDefeated = gameState.defeatedIds[rId];
          const hasSubmitted = !!r.selectedOptionId;
          const isPlayer = rId === gameState.playerRoleId;
          const isCurrentActive = rId === activeTargetId;

          return (
            <motion.button
              key={rId}
              whileHover={{ scale: isDefeated ? 1 : 1.05 }}
              onClick={() => onSelectTarget(rId)}
              className={`aspect-square rounded-full flex flex-col items-center justify-center relative cursor-pointer shadow-md transition-all duration-200 border-2 ${
                isDefeated
                  ? 'border-rose-950 bg-rose-950/10 opacity-40'
                  : isCurrentActive
                  ? 'border-amber-400 bg-[#16233d] shadow-[0_0_12px_rgba(245,158,11,0.35)] scale-105'
                  : 'border-slate-800 bg-[#070c16] hover:border-slate-600'
              }`}
              title={ROLE_DETAILS[rId].chineseName}
              id={`seat-token-${rId}`}
            >
              {/* Token reflection sheen */}
              <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-transparent via-white/5 to-white/10 pointer-events-none" />

              {/* Role icon */}
              <div className={isCurrentActive ? "scale-105" : ""}>{getRoleIcon(rId)}</div>
              
              {/* Abbreviated name label */}
              <span className="text-[8px] font-black tracking-tighter text-slate-300 font-sans mt-0.5">
                {getAbbrev(rId)}
              </span>

              {/* Float Rating tag (AAA, AA, etc.) */}
              {!isDefeated && (
                <div className="absolute -top-1 -right-1 bg-[#0b1323] border border-slate-800 px-1 py-0.2 rounded text-[7px] font-mono font-bold text-amber-400">
                  {rating}
                </div>
              )}

              {/* Is Player flag marker */}
              {isPlayer && (
                <div className="absolute -bottom-1 -left-1 bg-amber-500 border border-amber-400 w-3 h-3 rounded-full flex items-center justify-center text-[7px] font-black text-slate-950" title="玩家本尊">
                  我
                </div>
              )}

              {/* Defeated stamp */}
              {isDefeated && (
                <div className="absolute inset-0 rounded-full bg-rose-950/80 backdrop-blur-[0.5px] flex items-center justify-center text-[7.5px] text-rose-400 font-mono font-black tracking-tighter">
                  OUT
                </div>
              )}

              {/* Submitted checklist checkmark */}
              {hasSubmitted && gameState.currentPhase === 'secret_decision' && (
                <div className="absolute -bottom-1 -right-1 bg-emerald-500 text-slate-950 w-3 h-3 rounded-full flex items-center justify-center" title="已完成选择">
                  <CheckCircle className="w-2.5 h-2.5" />
                </div>
              )}
            </motion.button>
          );
        })}
      </div>

      {/* 3. Single elegant detailed ledger card of the active selected role */}
      <div className="bg-[#0c1220]/95 border-2 border-amber-500/20 p-4 rounded-xl relative overflow-hidden shadow-lg flex-1 flex flex-col justify-between">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-amber-600 via-amber-400 to-amber-700 opacity-60" />
        
        <div className="space-y-3">
          {/* Header block (Always visible, acts as toggle click target) */}
          <div 
            className="flex justify-between items-start border-b border-slate-800/60 pb-2 cursor-pointer hover:opacity-90 select-none"
            onClick={() => setIsExpanded(!isExpanded)}
            title="点击展开/收起席位经营明细"
          >
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-[7.5px] border border-slate-800 bg-slate-950 px-1 py-0.2 rounded font-mono text-slate-400 uppercase tracking-tight">
                  {activeTargetId === gameState.playerRoleId ? 'PLAYER 玩家' : `AI: ${selectedRole.aiStrategy.toUpperCase()}`}
                </span>
                <span className="text-[7px] text-amber-500 font-bold font-mono">
                  {isExpanded ? '[-] 折叠' : '[+] 展开'}
                </span>
              </div>
              <h3 className="text-xs font-black text-slate-100 mt-1">
                {selectedDetails.chineseName}
              </h3>
            </div>

            <div className="text-right">
              <span className={`text-[10px] font-mono font-black px-1.5 py-0.5 rounded ${
                selectedRating.startsWith('A') 
                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                  : selectedRating.startsWith('B') 
                  ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' 
                  : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
              }`}>
                {selectedRating} <span className="opacity-75">({selectedScore})</span>
              </span>
            </div>
          </div>

          {/* Collapsible content container */}
          {isExpanded ? (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="space-y-3"
            >
              {/* Defeated marker */}
              {isSelectedDefeated && (
                <div className="bg-rose-950/30 border border-rose-500/30 p-2 rounded-lg flex items-center gap-1.5 text-[10px] text-rose-300">
                  <ShieldAlert className="w-3.5 h-3.5 text-rose-400 animate-pulse shrink-0" />
                  <span>已爆盘出局: {isSelectedDefeated}</span>
                </div>
              )}

              {/* Core Metrics Matrix */}
              <div className="grid grid-cols-3 gap-1 bg-slate-950/40 p-2 rounded-lg text-[10.5px] font-mono">
                <div>
                  <span className="text-[7px] text-slate-500 block font-bold uppercase">持有资本</span>
                  <span className="font-bold text-amber-400">
                    {activeTargetId === 'government' || activeTargetId === 'ngo_media' ? '免持有' : `${selectedRole.funds}万`}
                  </span>
                </div>
                <div>
                  <span className="text-[7px] text-slate-500 block font-bold uppercase">年度排放</span>
                  <span className="font-bold text-rose-400">
                    {activeTargetId === 'bank' || activeTargetId === 'esg_fund' || activeTargetId === 'government' || activeTargetId === 'ngo_media' ? '免课' : `${selectedRole.emissions}t`}
                  </span>
                </div>
                <div>
                  <span className="text-[7px] text-slate-500 block font-bold uppercase">碳配额量</span>
                  <span className="font-bold text-sky-400">
                    {activeTargetId === 'government' || activeTargetId === 'ngo_media' ? '无' : `${selectedRole.carbonAllowance}t`}
                  </span>
                </div>
              </div>

              {/* Role Special Status Metric */}
              <div className="text-[9.5px] text-slate-300 space-y-1 py-1 border-t border-slate-800/40">
                {activeTargetId === 'manufacturer' && (
                  <div className="flex justify-between">
                    <span>品牌声誉度 (Brand Reputation):</span>
                    <strong className="text-slate-100 font-mono">{selectedRole.reputation} / 100</strong>
                  </div>
                )}
                {activeTargetId === 'bank' && (
                  <div className="space-y-1">
                    <div className="flex justify-between">
                      <span>金融风险 (Financial Risk):</span>
                      <strong className={selectedRole.riskLevel > 65 ? "text-rose-400 font-bold" : "text-slate-100 font-mono"}>{selectedRole.riskLevel}%</strong>
                    </div>
                    <div className="flex justify-between">
                      <span>绿色信贷余额 (Green Loans):</span>
                      <strong className="text-emerald-400 font-mono">{selectedRole.greenLoanBalance}万</strong>
                    </div>
                  </div>
                )}
                {activeTargetId === 'energy' && (
                  <div className="space-y-1">
                    <div className="flex justify-between">
                      <span>绿电占比 (Green Ratio):</span>
                      <strong className="text-emerald-400 font-mono">{selectedRole.greenElecRatio}%</strong>
                    </div>
                    <div className="flex justify-between">
                      <span>化石能源占比 (Fossil Ratio):</span>
                      <strong className="text-amber-500 font-mono">{selectedRole.fossilEnergyRatio}%</strong>
                    </div>
                  </div>
                )}
                {activeTargetId === 'esg_fund' && (
                  <div className="flex justify-between">
                    <span>组合ESG分 (Portfolio ESG):</span>
                    <strong className="text-emerald-400 font-mono">{selectedRole.portfolioEsg}分</strong>
                  </div>
                )}
                {activeTargetId === 'government' && (
                  <div className="space-y-1">
                    <div className="flex justify-between">
                      <span>社会稳定度 (Social Stability):</span>
                      <strong className={selectedRole.socialStability < 50 ? "text-rose-400 font-bold" : "text-slate-100 font-mono"}>{selectedRole.socialStability}%</strong>
                    </div>
                    <div className="flex justify-between">
                      <span>财政补贴预算 (Subsidies):</span>
                      <strong className="text-emerald-400 font-mono">{selectedRole.subsidyBudget}万</strong>
                    </div>
                  </div>
                )}
                {activeTargetId === 'ngo_media' && (
                  <div className="space-y-1">
                    <div className="flex justify-between">
                      <span>公众信赖度 (Trust & Cred):</span>
                      <strong className="text-slate-100 font-mono">{selectedRole.trust}%</strong>
                    </div>
                    <div className="flex justify-between">
                      <span>核查行动点数 (Audit Points):</span>
                      <strong className="text-amber-400 font-mono">{selectedRole.actionResources}点</strong>
                    </div>
                  </div>
                )}
              </div>

              {/* ESG Breakdown details */}
              <div className="flex justify-between items-center text-[9px] text-slate-500 border-t border-slate-800/40 pt-2">
                <span className="font-mono">E: {selectedRole.esgE} | S: {selectedRole.esgS} | G: {selectedRole.esgG}</span>
                <div className="flex gap-1.5 items-center">
                  {selectedRole.greenwashingMarkers > 0 && (
                    <span className="text-amber-500 font-black text-[9px] animate-pulse flex items-center gap-0.5" title="漂绿标记">
                      ⚠️{selectedRole.greenwashingMarkers}
                    </span>
                  )}
                  {selectedRole.greenwashingScandals > 0 && (
                    <span className="text-rose-500 font-black text-[9px] flex items-center gap-0.5" title="确证漂绿丑闻">
                      🚨{selectedRole.greenwashingScandals}
                    </span>
                  )}
                </div>
              </div>
            </motion.div>
          ) : (
            /* Compact inline preview when collapsed */
            <div 
              className="text-[10px] text-slate-400 bg-slate-950/40 p-2 rounded-lg cursor-pointer hover:bg-slate-950/60 font-sans flex flex-col gap-1 select-none"
              onClick={() => setIsExpanded(true)}
            >
              <div className="flex justify-between font-mono text-[9px]">
                <span>资金: <strong className="text-amber-400">{activeTargetId === 'government' || activeTargetId === 'ngo_media' ? '免持有' : `${selectedRole.funds}万`}</strong></span>
                <span>排放: <strong className="text-rose-400">{activeTargetId === 'bank' || activeTargetId === 'esg_fund' || activeTargetId === 'government' || activeTargetId === 'ngo_media' ? '免课' : `${selectedRole.emissions}t`}</strong></span>
              </div>
              <div className="text-[8px] text-slate-500 mt-1 flex justify-between items-center border-t border-slate-800/40 pt-1">
                <span>E:{selectedRole.esgE} S:{selectedRole.esgS} G:{selectedRole.esgG}</span>
                <span className="text-amber-500/90 font-bold hover:underline">点击展开详单 &darr;</span>
              </div>
            </div>
          )}
        </div>

        <div className="text-[8px] text-slate-500 italic text-center mt-3 border-t border-slate-800/40 pt-2 font-mono">
          * 提示：点击圆形角色席位可重定位监测目标。
        </div>
      </div>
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
