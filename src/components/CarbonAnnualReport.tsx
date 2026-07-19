import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  FileText, 
  TrendingUp, 
  TrendingDown, 
  Minus, 
  DollarSign, 
  Award, 
  AlertTriangle, 
  CheckCircle2, 
  XCircle,
  HelpCircle,
  ArrowRight
} from 'lucide-react';
import { GameState, RoleID } from '../types';
import { ROLE_DETAILS } from '../constants';
import { calculateESGScore, getESGRating } from '../services/gameEngine';

interface CarbonAnnualReportProps {
  gameState: GameState;
  onNextYear: () => void;
  isOpen: boolean;
}

export default function CarbonAnnualReport({
  gameState,
  onNextYear,
  isOpen,
}: CarbonAnnualReportProps) {
  const [activeTab, setActiveTab] = useState<any>('manufacturer');

  const isGameOver = gameState.currentPhase === 'game_over';

  React.useEffect(() => {
    if (isOpen) {
      setActiveTab(isGameOver ? 'summary' : 'manufacturer');
    }
  }, [isOpen, isGameOver]);

  if (!isOpen) return null;

  const roles = gameState.roles;

  // Helper to format deltas
  const renderDelta = (current: number, previous: number | undefined, isLowerBetter = false) => {
    if (previous === undefined) return <Minus className="w-3.5 h-3.5 text-slate-500" />;
    const delta = current - previous;
    if (delta === 0) return <span className="text-xs text-slate-400 font-mono font-medium">无变化</span>;

    const isGood = isLowerBetter ? delta < 0 : delta > 0;

    return (
      <span className={`text-xs font-black font-mono flex items-center gap-0.5 ${isGood ? 'text-emerald-400' : 'text-rose-400'}`}>
        {isGood ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
        {delta > 0 ? `+${(Math.round(delta * 10) / 10)}` : (Math.round(delta * 10) / 10)}
      </span>
    );
  };

  const renderSummaryScreen = () => {
    // 1. Get carbon price history from logs
    const history: number[] = [300];
    gameState.logs.forEach(log => {
      if (log.text.includes('指导价被更新为: HK$') || log.text.includes('指导价被更新为:HK$')) {
        const match = log.text.match(/HK\$(\d+)/);
        if (match) {
          history.push(parseInt(match[1], 10));
        }
      }
    });

    // 2. Sort roles to create leaderboard / final status
    const leaderboard = (Object.keys(roles) as RoleID[]).map((rId) => {
      const r = roles[rId];
      const score = calculateESGScore(r.esgE, r.esgS, r.esgG);
      const rating = getESGRating(score);
      const isDefeated = gameState.defeatedIds[rId];
      return {
        rId,
        name: ROLE_DETAILS[rId].chineseName,
        score,
        rating,
        funds: r.funds,
        emissions: r.emissions,
        isDefeated,
      };
    }).sort((a, b) => {
      if (a.isDefeated && !b.isDefeated) return 1;
      if (!a.isDefeated && b.isDefeated) return -1;
      return b.score - a.score;
    });

    // 3. Player status checks
    const pId = gameState.playerRoleId;
    const pRole = roles[pId];
    const pScore = calculateESGScore(pRole.esgE, pRole.esgS, pRole.esgG);
    const pRating = getESGRating(pScore);
    const pDetails = ROLE_DETAILS[pId];
    const pDefeated = gameState.defeatedIds[pId];

    // Player Victory Condition Checklist Checks
    const victoryStatusList = pDetails.victoryConditions.map((cond, idx) => {
      let completed = false;
      if (idx === 0 && pScore >= 70) completed = true;
      if (idx === 1 && pRole.funds > (pId === 'energy' ? 1000 : 800)) completed = true;
      if (idx === 2 && pId === 'manufacturer' && pRole.emissions <= 5600) completed = true;
      if (idx === 2 && pId === 'energy' && pRole.greenElecRatio >= 60) completed = true;
      if (idx === 2 && pId === 'bank' && pRole.riskLevel <= 35) completed = true;
      if (idx === 2 && pId === 'government' && pRole.socialStability >= 65) completed = true;
      if (idx === 1 && pId === 'government' && pRole.socialStability >= 65) completed = true;
      if (idx === 1 && pId === 'ngo_media' && pRole.publicInfluence >= 85) completed = true;
      if (idx === 1 && pId === 'bank' && pRole.greenLoanBalance >= 50) completed = true;
      return { cond, completed };
    });

    // Player Defeat Condition Checklist Checks
    const defeatStatusList = pDetails.defeatConditions.map((cond, idx) => {
      let triggered = false;
      if (idx === 1 && pScore < 40) triggered = true;
      if (idx === 2 && pId === 'bank' && pRole.riskLevel >= 80) triggered = true;
      if (idx === 0 && pId === 'government' && pRole.socialStability < 40) triggered = true;
      if (idx === 0 && pId === 'ngo_media' && pRole.trust < 45) triggered = true;
      if (pDefeated) triggered = true;
      return { cond, triggered };
    });

    const hasWonPlayer = !pDefeated && victoryStatusList.some(item => item.completed);

    return (
      <div className="space-y-6" id="summary-screen-content">
        {/* Success Card or Fail card */}
        <div className={`p-4 rounded-2xl border flex flex-col md:flex-row items-center justify-between gap-4 ${
          hasWonPlayer 
            ? 'bg-emerald-950/40 border-emerald-500/30 text-emerald-300' 
            : pDefeated
            ? 'bg-rose-950/40 border-rose-500/30 text-rose-300'
            : 'bg-amber-950/40 border-amber-500/30 text-amber-300'
        }`}>
          <div>
            <span className="text-[10px] font-mono tracking-widest uppercase font-bold block opacity-75">
              HUMAN PLAYER FINAL ENDING
            </span>
            <h3 className="text-md font-black flex items-center gap-1.5 mt-0.5">
              {hasWonPlayer ? '🎉 达成核心转型：凯旋完赛！' : pDefeated ? '🚨 破产出局：未达成绿色平衡' : '⚖️ 均衡完赛：守住了基本安全红线'}
            </h3>
            <p className="text-[11px] opacity-90 mt-1 max-w-xl">
              {hasWonPlayer 
                ? `恭喜您！作为【${pDetails.chineseName}】，在您的卓越领导下，不仅保证了平稳的财务运营，更完成了向低碳/高ESG的可持续跨越，成功满足了核心低碳转型凯旋目标！`
                : pDefeated
                ? `很遗憾，由于【${pDefeated}】，您的席位未能支撑到最后。在这个复杂的双碳利益交织大盘中，时刻关注红线指标至关重要。`
                : `您扮演的【${pDetails.chineseName}】成功生存到了终局。虽未完全满足凯旋目标，但您保障了本席位的合规运行，规避了爆盘风险，在双碳转型大潮中行稳致远。`
              }
            </p>
          </div>
          <div className="text-center shrink-0">
            <span className="text-[9px] block uppercase font-mono tracking-wider opacity-60">终局评级</span>
            <span className="text-xl font-black font-mono tracking-tighter text-amber-400 block">{pRating}</span>
            <span className="text-[10px] text-slate-400 font-mono">({pScore} 分)</span>
          </div>
        </div>

        {/* Global Leaderboard and Player Checklists */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Leaderboard */}
          <div className="bg-[#0b1323]/60 p-4 rounded-xl border border-slate-800">
            <h4 className="text-xs font-black text-amber-400 uppercase tracking-wider mb-3 flex items-center gap-1.5 border-b border-slate-800 pb-2">
              🏆 六席大盘总评榜 (Table Seating Leaderboard)
            </h4>
            <div className="space-y-2">
              {leaderboard.map((item, index) => {
                const isUser = item.rId === pId;
                return (
                  <div 
                    key={item.rId} 
                    className={`flex items-center justify-between p-2 rounded-lg border text-[11px] ${
                      isUser 
                        ? 'bg-amber-500/10 border-amber-500/30 font-bold' 
                        : 'bg-slate-900/60 border-slate-850/60'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className={`w-4 h-4 rounded-full flex items-center justify-center font-mono font-black text-[9px] ${
                        index === 0 ? 'bg-yellow-500 text-slate-950' : index === 1 ? 'bg-slate-300 text-slate-950' : 'bg-slate-800 text-slate-400'
                      }`}>
                        {index + 1}
                      </span>
                      <span className="text-slate-100 font-serif">
                        {item.name} {isUser && <span className="text-[9px] bg-amber-500 text-slate-950 px-1 py-0.2 rounded font-sans ml-1 font-black">人类</span>}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 font-mono">
                      <span className="text-slate-400">
                        {item.rId === 'government' || item.rId === 'ngo_media' ? '免持有' : `${Math.round(item.funds * 10) / 10}万`}
                      </span>
                      <span className="text-slate-500">|</span>
                      <span className={item.isDefeated ? 'text-rose-500 line-through' : 'text-amber-400'}>
                        {item.rating} ({item.score})
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* User checklists */}
          <div className="bg-[#0b1323]/60 p-4 rounded-xl border border-slate-800 space-y-4">
            <div>
              <h4 className="text-xs font-black text-emerald-400 uppercase tracking-wider mb-2 flex items-center gap-1 border-b border-slate-800 pb-1.5">
                🎯 您的转型凯旋达成度 (Victory Check)
              </h4>
              <ul className="space-y-1.5 text-[11px]">
                {victoryStatusList.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-1.5">
                    {item.completed ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                    ) : (
                      <Minus className="w-3.5 h-3.5 text-slate-600 shrink-0 mt-0.5" />
                    )}
                    <span className={item.completed ? 'text-slate-200' : 'text-slate-400'}>
                      {item.cond}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-black text-rose-400 uppercase tracking-wider mb-2 flex items-center gap-1 border-b border-slate-800 pb-1.5">
                ⚠️ 您的爆盘惩罚规避度 (Defeat Check)
              </h4>
              <ul className="space-y-1.5 text-[11px]">
                {defeatStatusList.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-1.5">
                    {item.triggered ? (
                      <XCircle className="w-3.5 h-3.5 text-rose-500 shrink-0 mt-0.5 animate-pulse" />
                    ) : (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                    )}
                    <span className={item.triggered ? 'text-rose-400 font-semibold' : 'text-slate-400'}>
                      {item.cond}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Carbon Price Trend Timeline */}
        <div className="bg-[#0b1323]/60 p-4 rounded-xl border border-slate-800">
          <h4 className="text-xs font-black text-amber-400 uppercase tracking-wider mb-3 flex items-center gap-1.5 border-b border-slate-800 pb-2">
            📈 碳交易指导价变动路径 (Carbon Price Trend Path)
          </h4>
          <div className="flex items-center justify-between px-6 py-2">
            {history.slice(0, gameState.gameMode === 'quick' ? 2 : 3).map((price, idx) => (
              <React.Fragment key={idx}>
                {idx > 0 && (
                  <div className="flex-1 h-1 bg-gradient-to-r from-amber-600/30 to-amber-400/50 mx-4 relative">
                    <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 text-[9px] font-mono text-slate-500 font-bold">
                      {Math.round(((price - history[idx - 1]) / history[idx - 1]) * 100)}%
                    </span>
                  </div>
                )}
                <div className="flex flex-col items-center">
                  <span className="text-[10px] text-slate-400 font-bold font-mono">YEAR 0{idx + 1}</span>
                  <div className="w-6 h-6 rounded-full bg-[#1c2e4d] border-2 border-amber-400 flex items-center justify-center font-mono font-black text-amber-400 text-[10px] mt-1 shadow-[0_0_8px_rgba(245,158,11,0.3)]">
                    Y{idx + 1}
                  </div>
                  <span className="text-[10px] font-mono font-black text-slate-100 mt-1">HK$ {price}</span>
                </div>
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* Educational Takeaways */}
        <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800/80">
          <h4 className="text-xs font-black text-sky-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
            📖 双碳与绿色金融核心启示 (Core Takeaways)
          </h4>
          <div className="space-y-2.5 text-[11px] leading-relaxed text-slate-300">
            <p>
              1. <strong>环境与资本的协同效应</strong>：企业并非处于环境保护的对立面。通过积极披露ESG表现与获得绿色信贷（Green Finance），企业可以显著摊薄低碳改造的现金流重载。
            </p>
            <p>
              2. <strong>碳市场的价格锚定</strong>：碳排放配额（Allowance）是大盘的稀缺性资产。紧缩的配额总量（Global Cap）与高昂的交易价格，能够强迫高耗能产业转型，同时也对绿电和新能源产生了溢价反馈。
            </p>
            <p>
              3. <strong>合规审计与公信力治理</strong>：通过穿透性核查与严格的环境公信力治理，可以有效平抑“漂绿（Greenwashing）”道德危机，保障社会绿色转型不因表面形式主义而失效。
            </p>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-md flex items-center justify-center z-50 p-2 md:p-4 overflow-y-auto select-none">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: "spring", duration: 0.5 }}
        className="w-full max-w-4xl bg-[#111827] border-4 md:border-[8px] border-amber-900/60 rounded-2xl md:rounded-3xl shadow-[0_30px_60px_rgba(0,0,0,0.9)] overflow-hidden flex flex-col h-[92dvh] md:h-[85vh]"
        id="annual-report-board"
      >
        {/* Ledger header */}
        <div className="bg-[#1b120c] px-6 py-4 border-b border-amber-900/40 flex items-center justify-between texture-wood">
          <div className="flex items-center gap-2.5">
            <FileText className="text-amber-400 w-5 h-5" />
            <div>
              <h2 className="text-md font-black uppercase tracking-widest text-amber-400">
                {isGameOver ? '🏆 博弈完赛大盘总结报告' : `📊 第 0${gameState.year} 年度经营报告与决议册`}
              </h2>
              <p className="text-[10px] text-slate-400 font-mono">
                {isGameOver ? 'FINAL PERFORMANCE REVIEW' : 'ANNUAL PERFORMANCE & COMPLIANCE LEDGER'}
              </p>
            </div>
          </div>

          <div className="bg-amber-950/40 border border-amber-500/30 text-amber-400 font-mono font-bold text-xs py-1 px-3 rounded-lg">
            {isGameOver ? '完赛总盘点' : `YEAR ${gameState.year} REPORT`}
          </div>
        </div>

        {/* Board content */}
        <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
          {/* Left seat selector tabs */}
          <div className="w-full md:w-60 bg-slate-950 border-r border-slate-850 p-4 flex flex-row md:flex-col gap-2 overflow-x-auto md:overflow-y-auto shrink-0 animate-fade-in">
            {isGameOver && (
              <button
                onClick={() => setActiveTab('summary')}
                className={`w-full text-left p-3 rounded-xl border flex flex-col justify-between transition-all gap-1 text-xs shrink-0 ${
                  activeTab === 'summary'
                    ? 'bg-gradient-to-r from-yellow-500 to-amber-500 text-slate-950 border-amber-600 shadow-md font-bold'
                    : 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-850'
                }`}
                id="tab-report-summary"
              >
                <div className="flex justify-between items-center w-full">
                  <span className="font-bold">🌟 终局大盘审计汇总</span>
                </div>
                <div className="text-[10px] mt-1.5 opacity-80 font-mono">
                  GLOBAL FINAL REVIEW
                </div>
              </button>
            )}

            {(Object.keys(roles) as RoleID[]).map((rId) => {
              const r = roles[rId];
              const score = calculateESGScore(r.esgE, r.esgS, r.esgG);
              const rating = getESGRating(score);
              const isDefeated = gameState.defeatedIds[rId];

              return (
                <button
                  key={rId}
                  onClick={() => setActiveTab(rId)}
                  className={`w-full text-left p-3 rounded-xl border flex flex-col justify-between transition-all gap-1 text-xs shrink-0 ${
                    activeTab === rId
                      ? 'bg-amber-500 text-slate-950 border-amber-600 shadow-md font-bold'
                      : 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-850'
                  }`}
                  id={`tab-report-${rId}`}
                >
                  <div className="flex justify-between items-center w-full">
                    <span className="truncate max-w-[120px]">{ROLE_DETAILS[rId].chineseName}</span>
                    {isDefeated && (
                      <span className="bg-red-900 text-red-100 text-[8px] font-black uppercase py-0.5 px-1.5 rounded">
                        已爆
                      </span>
                    )}
                  </div>
                  <div className="flex justify-between items-center text-[10px] mt-1.5 opacity-80 font-mono">
                    <span>{r.isAI ? 'AI顾问' : '人类玩家'}</span>
                    <span>ESG: {rating} ({score})</span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right ledger detailed card page */}
          <div className="flex-1 bg-[#1a2333]/30 p-6 overflow-y-auto flex flex-col justify-between">
            {(() => {
              if (activeTab === 'summary') {
                return renderSummaryScreen();
              }

              const rId = activeTab as RoleID;
              const r = roles[rId];
              if (!r) return null;
              const details = ROLE_DETAILS[rId];
              const currentScore = calculateESGScore(r.esgE, r.esgS, r.esgG);
              const currentRating = getESGRating(currentScore);

              const isDefeated = gameState.defeatedIds[rId];

              return (
                <div className="space-y-6 flex-1 flex flex-col justify-between">
                  <div>
                    {/* Seat Profile Info */}
                    <div className="flex justify-between items-start border-b border-slate-800 pb-4">
                      <div>
                        <h3 className="text-lg font-black text-slate-100">
                          {details.chineseName} ({details.englishName})
                        </h3>
                        <p className="text-xs text-slate-400 mt-1">{details.description}</p>
                      </div>

                      <div className="bg-slate-900 border border-slate-800 py-1.5 px-4 rounded-xl text-center">
                        <span className="text-[9px] text-slate-500 font-bold block uppercase tracking-wider">年度评级</span>
                        <span className="text-md font-black text-amber-400 font-mono">{currentRating} ({currentScore})</span>
                      </div>
                    </div>

                    {/* Defeated Warning */}
                    {isDefeated && (
                      <div className="bg-rose-950/40 border border-rose-500/30 p-3 rounded-xl flex items-center gap-3 text-rose-300 text-xs mt-4">
                        <AlertTriangle className="w-5 h-5 shrink-0 text-rose-400 animate-bounce" />
                        <div>
                          <strong className="font-bold">该席位爆盘出局：</strong>
                          <span>{isDefeated}</span>
                        </div>
                      </div>
                    )}

                    {/* Comparative statistics matrix */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6">
                      {/* Financial status */}
                      <div className="bg-slate-950/60 rounded-xl p-3.5 border border-slate-850">
                        <span className="text-[9px] text-slate-400 block font-bold uppercase tracking-wider mb-1.5">现金资本净值</span>
                        <div className="flex justify-between items-baseline">
                          <span className="text-md font-black text-slate-100 font-mono">
                            {rId === 'government' || rId === 'ngo_media' ? '免持有' : `${Math.round(r.funds * 10) / 10} 万`}
                          </span>
                          {rId !== 'government' && rId !== 'ngo_media' && renderDelta(r.funds, r.lastYearFunds)}
                        </div>
                      </div>

                      {/* Carbon footprint */}
                      <div className="bg-slate-950/60 rounded-xl p-3.5 border border-slate-850">
                        <span className="text-[9px] text-slate-400 block font-bold uppercase tracking-wider mb-1.5">年折算总排放量</span>
                        <div className="flex justify-between items-baseline">
                          <span className="text-md font-black text-slate-100 font-mono">
                            {rId === 'bank' || rId === 'esg_fund' || rId === 'government' || rId === 'ngo_media' ? '免课税' : `${Math.round(r.emissions)} 吨`}
                          </span>
                          {rId !== 'bank' && rId !== 'esg_fund' && rId !== 'government' && rId !== 'ngo_media' && renderDelta(r.emissions, r.lastYearEmissions, true)}
                        </div>
                      </div>

                      {/* ESG breakdown comparison */}
                      <div className="bg-slate-950/60 rounded-xl p-3.5 border border-slate-850">
                        <span className="text-[9px] text-slate-400 block font-bold uppercase tracking-wider mb-1.5">ESG综合分数</span>
                        <div className="flex justify-between items-baseline">
                          <span className="text-md font-black text-slate-100 font-mono">
                            {(Math.round(currentScore * 10) / 10).toFixed(currentScore % 1 === 0 ? 0 : 1)} 分
                          </span>
                          {renderDelta(currentScore, r.lastYearEsg)}
                        </div>
                      </div>
                    </div>

                    {/* Specific Role Victories condition logs */}
                    <div className="mt-6 bg-[#1a2333]/50 border border-slate-800 rounded-xl p-4">
                      <h4 className="text-xs font-black text-amber-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-amber-400" />
                        终局胜负盘点 (Conditions Review)
                      </h4>

                      <div className="space-y-3">
                        {/* Victory list */}
                        <div>
                          <span className="text-[9px] font-mono font-black text-emerald-500 uppercase tracking-widest block mb-1">
                            🏆 凯旋条件达成状况 (Victory)
                          </span>
                          <ul className="space-y-1.5">
                            {details.victoryConditions.map((cond, idx) => {
                              // Rough heuristic to verify conditions in UI
                              let completed = false;
                              if (idx === 0 && currentScore >= 70) completed = true;
                              if (idx === 1 && r.funds > (rId === 'energy' ? 1000 : 800)) completed = true;
                              if (idx === 2 && rId === 'manufacturer' && r.emissions <= 5600) completed = true;
                              if (idx === 2 && rId === 'energy' && r.greenElecRatio >= 60) completed = true;
                              if (idx === 2 && rId === 'bank' && r.riskLevel <= 35) completed = true;
                              if (idx === 2 && rId === 'government' && r.socialStability >= 65) completed = true;
                              if (idx === 1 && rId === 'government' && r.socialStability >= 65) completed = true;
                              if (idx === 1 && rId === 'ngo_media' && r.publicInfluence >= 85) completed = true;
                              if (idx === 1 && rId === 'bank' && r.greenLoanBalance >= 50) completed = true; // green loan ratio

                              return (
                                <li key={idx} className="text-xs flex items-start gap-2 text-slate-300">
                                  {completed ? (
                                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                                  ) : (
                                    <Minus className="w-3.5 h-3.5 text-slate-600 shrink-0 mt-0.5" />
                                  )}
                                  <span className={completed ? 'text-slate-200 font-semibold' : 'text-slate-400'}>
                                    {cond}
                                  </span>
                                </li>
                              );
                            })}
                          </ul>
                        </div>

                        {/* Defeat list */}
                        <div className="border-t border-slate-850 pt-2.5">
                          <span className="text-[9px] font-mono font-black text-rose-500 uppercase tracking-widest block mb-1">
                            ⚠️ 爆盘败北惩罚条件 (Defeat)
                          </span>
                          <ul className="space-y-1.5">
                            {details.defeatConditions.map((cond, idx) => {
                              let triggered = false;
                              if (idx === 1 && currentScore < 40) triggered = true;
                              if (idx === 2 && rId === 'bank' && r.riskLevel >= 80) triggered = true;
                              if (idx === 0 && rId === 'government' && r.socialStability < 40) triggered = true;
                              if (idx === 0 && rId === 'ngo_media' && r.trust < 45) triggered = true;
                              if (isDefeated) triggered = true;

                              return (
                                <li key={idx} className="text-xs flex items-start gap-2 text-slate-400">
                                  {triggered ? (
                                    <XCircle className="w-3.5 h-3.5 text-rose-400 shrink-0 mt-0.5 animate-pulse" />
                                  ) : (
                                    <Minus className="w-3.5 h-3.5 text-slate-600 shrink-0 mt-0.5" />
                                  )}
                                  <span className={triggered ? 'text-rose-400 font-semibold' : 'text-slate-400'}>
                                    {cond}
                                  </span>
                                </li>
                              );
                            })}
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Subtitle comment from board */}
                  <div className="text-[10px] text-amber-500 italic font-mono mt-4 text-center">
                    * 董事会议签发核查：年度内未核对出漏账、假账，全数审计通过。
                  </div>
                </div>
              );
            })()}
          </div>
        </div>

        {/* Footer ledger controls */}
        <div className="bg-[#1b120c] p-5 border-t border-amber-900/40 flex items-center justify-between">
          <div className="text-xs text-slate-400 font-sans">
            {isGameOver ? '博弈全部完赛，可重新配置新局' : '点击右侧按钮，结算本年度财务并跨入下一波环境局势。'}
          </div>

          <button
            onClick={onNextYear}
            className="flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-black uppercase tracking-widest text-xs py-3.5 px-6 rounded-xl transition-all"
            id="btn-report-next"
          >
            <span>
              {isGameOver 
                ? '重置博弈对局' 
                : (gameState.year >= (gameState.gameMode === 'quick' ? 2 : 3)) 
                  ? '生成最终报告' 
                  : '进入下一年决策会 / NEXT YEAR'
              }
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </motion.div>
    </div>
  );
}
