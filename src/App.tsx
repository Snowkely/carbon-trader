/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  initializeGame,
  advancePhase,
  applyAbility,
  applyDecisionCard,
  calculateESGScore,
  getESGRating,
  handleGreenwashingInvestigation,
} from './services/gameEngine';
import { DECISION_CARDS, ROLE_DETAILS } from './constants';
import { GameMode, GamePhase, GameState, RoleID } from './types';

// Custom Carbon themed board-game components
import CarbonStartScreen from './components/CarbonStartScreen';
import CarbonHUD from './components/CarbonHUD';
import CarbonStakeholderRail from './components/CarbonStakeholderRail';
import CarbonEventCard from './components/CarbonEventCard';
import CarbonDecisionCard from './components/CarbonDecisionCard';
import CarbonPhaseModal from './components/CarbonPhaseModal';
import CarbonAnnualReport from './components/CarbonAnnualReport';

export default function App() {
  const [selectedRole, setSelectedRole] = useState<RoleID>('manufacturer');
  const [gameMode, setGameMode] = useState<GameMode>('standard');
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [phaseModalOpen, setPhaseModalOpen] = useState<boolean>(false);

  // Target selection for special abilities & audit
  const [abilityTarget, setAbilityTarget] = useState<RoleID>('manufacturer');

  // Trigger phase modal whenever the phase updates
  useEffect(() => {
    if (gameState) {
      setPhaseModalOpen(true);
    }
  }, [gameState?.currentPhase, gameState?.year]);

  const handleStartGame = () => {
    const newState = initializeGame(selectedRole, gameMode);
    setGameState(newState);
    setAbilityTarget(selectedRole); // Default target is self
  };

  const handleAdvancePhase = () => {
    if (!gameState) return;
    const nextState = advancePhase(gameState);
    setGameState(nextState);
  };

  const handleApplyDecision = (roleId: RoleID, optionId: string) => {
    if (!gameState) return;
    const card = gameState.currentDecisions[roleId];
    if (!card) return;
    const nextState = applyDecisionCard(gameState, roleId, card.id, optionId);
    setGameState(nextState);
  };

  const handleTriggerAbility = (roleId: RoleID, abilityId: string) => {
    if (!gameState) return;
    const nextState = applyAbility(gameState, roleId, abilityId, abilityTarget);
    setGameState(nextState);
  };

  const handleTriggerNgoInvestigation = (targetId: RoleID) => {
    if (!gameState) return;
    const nextState = handleGreenwashingInvestigation(gameState, targetId);
    setGameState(nextState);
  };

  const handleReportNext = () => {
    if (!gameState) return;
    if (gameState.currentPhase === 'game_over') {
      setGameState(null);
    } else {
      handleAdvancePhase();
    }
  };

  // If no game has started, show the gorgeous Start Screen
  if (!gameState) {
    return (
      <CarbonStartScreen
        selectedRoleId={selectedRole}
        onSelectRole={setSelectedRole}
        gameMode={gameMode}
        onSelectMode={setGameMode}
        onLaunchGame={handleStartGame}
      />
    );
  }

  // Active role variables
  const playerRoleId = gameState.playerRoleId;
  const playerRoleState = gameState.roles[playerRoleId];
  const activeDecisionCard = gameState.currentDecisions[playerRoleId];
  const hasSubmittedDecision = !!playerRoleState?.selectedOptionId;

  // Determine if we should show full-screen report or game-over ledger
  const isReportPhase = gameState.currentPhase === 'annual_report' || gameState.currentPhase === 'game_over';

  const getRoleDecisionDetails = (roleId: RoleID) => {
    const r = gameState.roles[roleId];
    if (!r.selectedDecisionId || !r.selectedOptionId) {
      return { cardName: '无/自主行动', optionName: '不作项目立项', cost: 0, effect: '无直接运营损耗变动' };
    }
    const card = DECISION_CARDS.find(c => c.id === r.selectedDecisionId);
    const option = card?.options.find(o => o.id === r.selectedOptionId);
    return {
      cardName: card?.name || '未知决策',
      optionName: option?.name || '默认方案',
      cost: option?.cost || 0,
      effect: option?.effectText || '无变动效应'
    };
  };

  const renderCompactAuditLedgerInline = () => {
    const recentLogs = gameState.logs.slice(-3).reverse();
    return (
      <div className="bg-[#080d19]/85 border border-amber-500/10 rounded-xl p-3 text-left shadow-inner">
        <span className="text-[9px] font-sans font-black text-amber-500/80 uppercase tracking-widest block mb-1">
          📥 近期战术行动摘要 (Recent Action Feed)
        </span>
        <div className="space-y-1 text-[10.5px] text-slate-300">
          {recentLogs.map((log) => (
            <div key={log.id} className="truncate">
              <span className="text-amber-500/60 font-mono font-bold mr-1">[Y{log.year} {log.phase === 'negotiation_trading' ? '行动' : log.phase}]</span>
              <span>{log.text}</span>
            </div>
          ))}
          {gameState.logs.length === 0 && (
            <div className="text-slate-500 italic">等待触发行动技能以记录日志...</div>
          )}
        </div>
      </div>
    );
  };

  const renderEventRevealPhase = () => {
    return (
      <div className="flex flex-col items-center gap-6 py-4 max-w-xl mx-auto w-full" id="stage-event-reveal">
        <div className="text-center">
          <span className="bg-amber-500/15 text-amber-400 border border-amber-500/20 text-[9px] font-mono font-black uppercase tracking-[0.2em] px-3 py-1 rounded-full">
            第 {gameState.year} 年度 • 阶段 1：大局环境事件公布
          </span>
          <h2 className="text-lg font-black text-slate-100 tracking-wider mt-2 font-sans">
            年度事件区 (Event Slot)
          </h2>
        </div>

        <div className="transform transition-transform hover:scale-[1.02] duration-300">
          <CarbonEventCard event={gameState.currentEvent} />
        </div>

        <div className="w-full bg-[#0c1220]/95 border border-amber-500/15 rounded-xl p-4 text-center text-xs leading-relaxed text-slate-300 relative shadow-lg">
          <div className="absolute top-0 left-0 w-full h-1 bg-amber-500/40" />
          <h3 className="font-bold text-amber-400 uppercase tracking-widest mb-1.5">
            📢 环境卡阶段效应规则
          </h3>
          <p className="font-serif italic text-[11px] leading-normal text-slate-300">
            "{gameState.currentEvent?.description}"
          </p>
          <div className="mt-2.5 pt-2 border-t border-slate-800/40 font-mono text-[10.5px] text-emerald-400 font-bold">
            影响大盘效应: {gameState.currentEvent?.effectText}
          </div>
        </div>

        <button
          onClick={handleAdvancePhase}
          className="flex items-center justify-center gap-2 bg-gradient-to-r from-yellow-400 via-amber-400 to-yellow-500 text-slate-950 font-black uppercase tracking-wider text-xs py-3.5 px-10 rounded-xl transition-all duration-150 hover:brightness-105 hover:-translate-y-0.5 active:translate-y-0.5 border-b-4 border-amber-700 shadow-[0_4px_12px_rgba(245,158,11,0.2)] cursor-pointer mt-2"
          id="btn-event-confirm"
        >
          <span>通知席位入席 • 开始商议与行动 (Join Table)</span>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M5 12h14" />
            <path d="m12 5 7 7-7 7" />
          </svg>
        </button>
      </div>
    );
  };

  const renderNegotiationPhase = () => {
    return (
      <div className="flex flex-col gap-5 py-2 w-full animate-fade-in" id="stage-negotiation-trading">
        <div className="text-center max-w-xl mx-auto">
          <span className="bg-emerald-500/15 text-emerald-400 border border-emerald-500/20 text-[9px] font-mono font-black uppercase tracking-[0.2em] px-3 py-1 rounded-full">
            第 {gameState.year} 年度 • 阶段 2：多方策略协商与战术行动
          </span>
          <h2 className="text-lg font-black text-slate-100 tracking-wider mt-2 font-sans">
            多方席位圆桌协商大盘 (Tabletop Negotiation Desk)
          </h2>
          <p className="text-[10px] text-slate-400 mt-1 leading-relaxed">
            作为决策者，您可以对特定角色触发其拥有的专属限次技能。点击右侧【圆形角色席位】可重设您的战术【🎯操作靶向目标】。
          </p>
        </div>

        <div className="bg-[#0b1323]/90 border border-slate-800/60 rounded-xl p-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs shadow-md">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-slate-400 font-bold">🎯 行动/穿透调查当前靶向:</span>
            <span className="text-amber-400 font-black bg-amber-400/10 border border-amber-500/20 px-2.5 py-0.5 rounded uppercase font-mono">
              {ROLE_DETAILS[abilityTarget].chineseName} ({gameState.roles[abilityTarget].isAI ? 'AI顾问席位' : '人类玩家您'})
            </span>
          </div>
          <div className="text-[10px] text-slate-400 italic">
            (点击右侧圆形席位可快速重定位操作靶标)
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-1">
          {(Object.keys(gameState.roles) as RoleID[]).map((rId) => {
            const r = gameState.roles[rId];
            const isPlayerRole = rId === playerRoleId;
            return (
              <div 
                key={rId} 
                className={`border-2 p-4 rounded-2xl flex flex-col bg-[#070c17]/95 relative overflow-hidden shadow-lg transition-all ${
                  isPlayerRole 
                    ? 'border-amber-500/40 ring-1 ring-amber-500/10' 
                    : 'border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className={`absolute top-0 left-0 w-full h-1 ${
                  isPlayerRole ? 'bg-amber-400' : 'bg-slate-700 opacity-60'
                }`} />

                <div className="flex justify-between items-center border-b border-slate-800/60 pb-2 mb-3">
                  <span className={`text-[11px] font-sans font-black uppercase tracking-wider ${
                    isPlayerRole ? 'text-amber-400' : 'text-slate-300'
                  }`}>
                    {ROLE_DETAILS[rId].chineseName} {isPlayerRole && '⭐'}
                  </span>
                  <span className="text-[9px] font-mono font-bold bg-slate-950/60 text-slate-500 px-1.5 py-0.5 rounded">
                    {rId.toUpperCase()}
                  </span>
                </div>

                <div className="flex-1 flex flex-col gap-2.5">
                  {(Object.values(r.abilities) as any[]).map((ab) => {
                    const hasUsesLeft = ab.usedCount < ab.maxUses;
                    return (
                      <div key={ab.id} className="text-left bg-slate-950/40 p-2.5 rounded-xl border border-slate-900 flex flex-col justify-between gap-2">
                        <div>
                          <div className="flex justify-between items-center mb-1">
                            <span className="text-[11px] font-bold text-slate-200">{ab.name}</span>
                            <span className={`text-[9px] font-mono px-1.5 py-0.2 rounded font-black ${
                              hasUsesLeft ? 'bg-amber-500/10 text-amber-400' : 'bg-rose-950/20 text-rose-500'
                            }`}>
                              用度: {ab.usedCount}/{ab.maxUses}
                            </span>
                          </div>
                          <p className="text-[10px] text-slate-400 leading-normal min-h-[30px]">
                            {ab.description}
                          </p>
                        </div>

                        <button
                          onClick={() => handleTriggerAbility(rId, ab.id)}
                          disabled={!hasUsesLeft}
                          className={`w-full text-[9.5px] font-black py-1.5 rounded-lg text-center border transition-all truncate uppercase tracking-wider ${
                            !hasUsesLeft
                              ? 'bg-slate-900 text-slate-600 cursor-not-allowed border-transparent'
                              : 'bg-amber-950/30 border-amber-500/20 hover:bg-amber-900/30 hover:border-amber-500/40 text-amber-400 cursor-pointer active:scale-[0.98]'
                          }`}
                        >
                          {hasUsesLeft ? `激活行动技能 →` : '技能次数耗尽'}
                        </button>
                      </div>
                    );
                  })}

                  {rId === 'ngo_media' && (
                    <div className="text-left bg-slate-950/40 p-2.5 rounded-xl border border-rose-950/10 flex flex-col justify-between gap-2">
                      <div>
                        <div className="flex justify-between items-center mb-1">
                          <span className="text-[11px] font-bold text-rose-300">🎯 发动穿透核查</span>
                          <span className="text-[9px] font-mono px-1.5 bg-rose-500/15 text-rose-400 rounded font-black">
                            调查战术
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-400 leading-normal min-h-[30px]">
                          对【{ROLE_DETAILS[abilityTarget].chineseName}】开展深度核查。若目标含有“漂绿嫌疑标记”则其遭到严厉资金与E/G评分挫败。
                        </p>
                      </div>
                      
                      <button
                        onClick={() => handleTriggerNgoInvestigation(abilityTarget)}
                        className="w-full text-[9.5px] font-black py-1.5 rounded-lg text-center bg-rose-950/40 border border-rose-500/20 hover:bg-rose-900/40 hover:border-rose-500/30 text-rose-300 cursor-pointer active:scale-[0.98] uppercase tracking-wider"
                      >
                        启动漂绿合规穿透核查
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {renderCompactAuditLedgerInline()}

        <div className="flex justify-center mt-3">
          <button
            onClick={handleAdvancePhase}
            className="flex items-center justify-center gap-2 bg-gradient-to-r from-yellow-400 via-amber-400 to-yellow-500 text-slate-950 font-black uppercase tracking-wider text-xs py-3.5 px-12 rounded-xl transition-all duration-150 hover:brightness-105 hover:-translate-y-0.5 active:translate-y-0.5 border-b-4 border-amber-700 shadow-[0_4px_12px_rgba(245,158,11,0.2)] cursor-pointer"
            id="btn-negotiation-confirm"
          >
            <span>锁定协商讨论 • 进入秘密低碳决策 (Go to Secret Decisions)</span>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M5 12h14" />
              <path d="m12 5 7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>
    );
  };

  const renderSecretDecisionPhase = () => {
    return (
      <div className="flex flex-col items-center gap-5 py-2 max-w-4xl mx-auto w-full animate-fade-in" id="stage-secret-decision">
        <div className="text-center">
          <span className="bg-amber-500/15 text-amber-400 border border-amber-500/20 text-[9px] font-mono font-black uppercase tracking-[0.2em] px-3 py-1 rounded-full">
            第 {gameState.year} 年度 • 阶段 3：独立战略决策表决
          </span>
          <h2 className="text-lg font-black text-slate-100 tracking-wider mt-2 font-sans">
            秘密战略指令卡 (Strategy Directive Hand)
          </h2>
          <p className="text-[10px] text-slate-400 mt-1 max-w-lg mx-auto">
            请认真审视并点击执行本期专属董事会大卡上的 A/B/C 三个分支，AI顾问席位将在后台同步秘密做出决策。
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 w-full items-start">
          <div className="md:col-span-4 flex flex-col gap-3">
            <span className="text-[10px] text-amber-500/60 font-mono font-bold uppercase tracking-widest block text-center">
              📢 本年度环境背景卡 (Context Reference)
            </span>
            <div className="opacity-90 hover:opacity-100 transition-opacity flex justify-center">
              <CarbonEventCard event={gameState.currentEvent} />
            </div>
            <div className="bg-slate-950/60 border border-slate-800/80 p-3 rounded-xl text-[10px] leading-relaxed text-slate-400 text-left">
              <span className="text-amber-500 font-bold block mb-1">环境大盘加成效应：</span>
              {gameState.currentEvent?.effectText}
            </div>
          </div>

          <div className="md:col-span-8 flex flex-col gap-2">
            <span className="text-[10px] text-amber-500/60 font-mono font-bold uppercase tracking-widest block text-center md:text-left">
              您的立项决策卡 (Active Strategic Ballot)
            </span>
            <CarbonDecisionCard
              decisionCard={activeDecisionCard}
              selectedOptionId={playerRoleState?.selectedOptionId}
              isAI={playerRoleState?.isAI}
              isPhaseSecretDecision={gameState.currentPhase === 'secret_decision'}
              onApplyOption={(optionId) => handleApplyDecision(playerRoleId, optionId)}
              currentEventId={gameState.currentEvent?.id}
            />
          </div>
        </div>

        <div className="w-full bg-[#0b1323]/50 border border-slate-800 p-3.5 rounded-xl flex items-center justify-between gap-4 mt-2">
          <div className="text-[10px] text-slate-400 max-w-[65%] leading-relaxed text-left">
            {hasSubmittedDecision
              ? '✅ 您的本年度战略决策案已秘密提交。点击右侧黄金按钮，立刻运行多方同步结算。'
              : '✍️ 提示：请点击选择战略行动卡上的 A、B、C 方案以提交决策。'}
          </div>

          <button
            onClick={handleAdvancePhase}
            disabled={!hasSubmittedDecision}
            className={`flex items-center justify-center gap-1.5 font-black uppercase tracking-widest text-[10.5px] py-3 px-6 rounded-lg transition-all shadow-[0_3px_0_rgba(0,0,0,0.3)] shrink-0 cursor-pointer ${
              !hasSubmittedDecision
                ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                : 'bg-gradient-to-r from-yellow-400 to-amber-500 text-slate-950 hover:brightness-105 active:translate-y-0.5'
            }`}
            id="btn-board-advance"
          >
            <span>提交决策并启动结算 →</span>
          </button>
        </div>
      </div>
    );
  };

  const renderSynchronousSettlementPhase = () => {
    return (
      <div className="flex flex-col gap-5 py-2 max-w-3xl mx-auto w-full animate-fade-in" id="stage-synchronous-settlement">
        <div className="text-center">
          <span className="bg-amber-500/15 text-amber-400 border border-amber-500/20 text-[9px] font-mono font-black uppercase tracking-[0.2em] px-3 py-1 rounded-full">
            第 {gameState.year} 年度 • 阶段 4：董事会项目同步结算单
          </span>
          <h2 className="text-lg font-black text-slate-100 tracking-wider mt-2 font-sans">
            各席位年度决策结果明细 (Settlement Ledger)
          </h2>
          <p className="text-[10px] text-slate-400 mt-1">
            本期博弈各方在后台同时翻开并执行了如下战略指令卡，其折旧资金支出、声誉加码以及环境绩效已同步计入最新资产。
          </p>
        </div>

        <div className="bg-[#fcf8f2] text-slate-900 border-[5px] border-amber-900/15 rounded-2xl shadow-[0_20px_40px_rgba(0,0,0,0.7)] p-6 relative select-none">
          <div className="absolute top-4 right-4 text-[9px] font-mono text-amber-800/40 uppercase font-bold tracking-widest pointer-events-none select-none">
            APPROVED BY CARBONBOARD
          </div>

          <h3 className="text-center font-serif text-sm font-bold tracking-widest text-[#2a2520] uppercase border-b-2 border-dashed border-amber-900/30 pb-3 mb-4">
            年度董事会项目财务与环境减耗清算汇总
          </h3>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-[11px] font-sans border-collapse">
              <thead>
                <tr className="border-b border-amber-900/20 text-[#5a4a3a] font-black uppercase text-[10px]">
                  <th className="py-2.5">博弈岗位 (Role)</th>
                  <th className="py-2.5">选择立项方案 (Decision Project)</th>
                  <th className="py-2.5 text-right">支出预算 (Cost)</th>
                  <th className="py-2.5 text-right pl-3">立项效应 (Consequences)</th>
                </tr>
              </thead>
              <tbody>
                {(Object.keys(gameState.roles) as RoleID[]).map((rId) => {
                  const r = gameState.roles[rId];
                  const dec = getRoleDecisionDetails(rId);
                  const isPlayer = rId === playerRoleId;

                  return (
                    <tr 
                      key={rId} 
                      className={`border-b border-amber-900/10 hover:bg-amber-950/5 transition-colors ${
                        isPlayer ? 'bg-amber-500/10 font-bold' : ''
                      }`}
                    >
                      <td className="py-3 font-serif font-black text-[#3a2f25]">
                        {ROLE_DETAILS[rId].chineseName} {isPlayer && '(人类)'}
                      </td>
                      <td className="py-3 pr-2">
                        <div className="font-sans font-bold text-[#4a3e35]">
                          {dec.cardName}
                        </div>
                        <div className="text-[10px] text-slate-600 truncate max-w-[220px]" title={dec.optionName}>
                          {dec.optionName}
                        </div>
                      </td>
                      <td className="py-3 text-right font-mono text-red-700">
                        {dec.cost > 0 ? `-${dec.cost} 万` : '0 万'}
                      </td>
                      <td className="py-3 text-right text-[10px] text-emerald-800 font-medium pl-3 max-w-[180px] truncate" title={dec.effect}>
                        {dec.effect}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="mt-5 pt-3 border-t-2 border-dashed border-amber-900/20 text-[10px] text-slate-600 flex justify-between items-center font-mono">
            <span>结算日期: Year {gameState.year} Synchronous Settlement</span>
            <span className="text-[#8b5a2b] font-bold">审核状态: 拟定核算无误</span>
          </div>
        </div>

        <div className="bg-[#0b1323]/50 border border-slate-800 p-3 rounded-xl flex items-center justify-between gap-4 mt-1">
          <div className="text-[10px] text-slate-400">
            👉 点击推进，大盘配额核算中心将启动供需清账，买入/卖出碳权并生成碳税。
          </div>
          <button
            onClick={handleAdvancePhase}
            className="flex items-center justify-center gap-1.5 font-black uppercase tracking-widest text-[10px] py-3 px-6 bg-gradient-to-r from-yellow-400 to-amber-500 text-slate-950 hover:brightness-105 active:translate-y-0.5 rounded-lg shadow-[0_3px_0_rgba(0,0,0,0.3)] cursor-pointer"
            id="btn-settle-confirm"
          >
            <span>启动配额清算与市场结算 →</span>
          </button>
        </div>
      </div>
    );
  };

  const renderCarbonMarketSettlementPhase = () => {
    const getMarketStatsForRole = (roleId: RoleID) => {
      const r = gameState.roles[roleId];
      if (roleId === 'government' || roleId === 'ngo_media') {
        return { allowance: 0, emissions: 0, net: 0, desc: '不参与配额交易' };
      }
      const net = r.carbonAllowance - r.emissions;
      return {
        allowance: r.carbonAllowance,
        emissions: r.emissions,
        net,
        desc: net < 0 ? `缺口 ${Math.abs(net)} 吨` : net > 0 ? `盈余 ${net} 吨` : '配额持平'
      };
    };

    return (
      <div className="flex flex-col gap-5 py-2 max-w-3xl mx-auto w-full animate-fade-in" id="stage-carbon-market">
        <div className="text-center">
          <span className="bg-amber-500/15 text-amber-400 border border-amber-500/20 text-[9px] font-mono font-black uppercase tracking-[0.2em] px-3 py-1 rounded-full">
            第 {gameState.year} 年度 • 阶段 5：全国碳权排放配额交易大盘
          </span>
          <h2 className="text-lg font-black text-slate-100 tracking-wider mt-2 font-sans">
            碳市场结算单 (Carbon Clearance Desk)
          </h2>
          <p className="text-[10px] text-slate-400 mt-1">
            大局配额核算中心已对各席位碳排放进行穿透式审计：多余配额自动挂牌卖出，超标主体以当前碳指导价强制代扣买入，配额枯竭不足部分课征惩罚性重碳税。
          </p>
        </div>

        <div className="bg-[#fcf8f2] text-slate-900 border-[5px] border-amber-900/15 rounded-2xl shadow-[0_20px_40px_rgba(0,0,0,0.7)] p-6 relative">
          <div className="absolute top-4 right-4 text-[9px] font-mono text-amber-800/40 uppercase font-bold tracking-widest pointer-events-none select-none">
            CLEARING SYSTEM V3.0
          </div>

          <h3 className="text-center font-serif text-sm font-bold tracking-widest text-[#2a2520] uppercase border-b-2 border-dashed border-amber-900/30 pb-3 mb-4">
            配额清盘与碳税征收财务发票 (Carbon Clearance & Tax Invoice)
          </h3>

          <div className="grid grid-cols-3 gap-3 mb-5 text-center bg-[#f7f2ea] p-3.5 rounded-xl border border-amber-900/10">
            <div>
              <span className="text-[9px] font-mono text-slate-500 block uppercase font-bold">本期碳市场指导价 (Price)</span>
              <span className="text-xs md:text-sm font-black font-mono text-amber-900">HK$ {gameState.carbonPrice} <span className="text-[9px] font-normal">/ 吨</span></span>
            </div>
            <div>
              <span className="text-[9px] font-mono text-slate-500 block uppercase font-bold">大盘配额总量 (Global Cap)</span>
              <span className="text-xs md:text-sm font-black font-mono text-emerald-800">{gameState.globalCarbonCap} <span className="text-[9px] font-normal">吨</span></span>
            </div>
            <div>
              <span className="text-[9px] font-mono text-slate-500 block uppercase font-bold">碳交易活跃度 (Activity)</span>
              <span className="text-xs md:text-sm font-black font-mono text-blue-800">{gameState.marketActivity} %</span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-[11px] font-sans border-collapse">
              <thead>
                <tr className="border-b border-amber-900/20 text-[#5a4a3a] font-black uppercase text-[10px]">
                  <th className="py-2">博弈席位 (Role)</th>
                  <th className="py-2 text-right">年度碳配额 (Allowance)</th>
                  <th className="py-2 text-right">实际二氧化碳 (Emissions)</th>
                  <th className="py-2 text-right">交易头寸 (Position)</th>
                </tr>
              </thead>
              <tbody>
                {(Object.keys(gameState.roles) as RoleID[]).map((rId) => {
                  const r = gameState.roles[rId];
                  const stats = getMarketStatsForRole(rId);
                  const isPlayer = rId === playerRoleId;

                  return (
                    <tr 
                      key={rId} 
                      className={`border-b border-amber-900/10 hover:bg-amber-950/5 transition-colors ${
                        isPlayer ? 'bg-amber-500/10 font-bold' : ''
                      }`}
                    >
                      <td className="py-2.5 font-serif font-black text-[#3a2f25]">
                        {ROLE_DETAILS[rId].chineseName} {isPlayer && '(人类)'}
                      </td>
                      <td className="py-2.5 text-right font-mono text-slate-700">
                        {rId === 'government' || rId === 'ngo_media' ? 'N/A' : `${stats.allowance} 吨`}
                      </td>
                      <td className="py-2.5 text-right font-mono text-slate-700">
                        {rId === 'government' || rId === 'ngo_media' ? 'N/A' : `${stats.emissions} 吨`}
                      </td>
                      <td className={`py-2.5 text-right font-mono font-bold ${
                        stats.net < 0 ? 'text-red-600' : stats.net > 0 ? 'text-emerald-600' : 'text-slate-500'
                      }`}>
                        {stats.net === 0 ? 'N/A' : stats.net < 0 ? `-${Math.abs(stats.net)} 吨` : `+${stats.net} 吨`}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {gameState.trades.length > 0 && (
            <div className="mt-4 pt-3 border-t border-dashed border-amber-900/20 text-left">
              <span className="text-[9.5px] font-sans font-black text-[#5a4a3a] uppercase tracking-wider block mb-1.5">
                📜 清算中心交易核算记录 (Recorded Trades):
              </span>
              <div className="max-h-24 overflow-y-auto space-y-1.5 text-[9.5px] font-sans leading-relaxed text-slate-700 bg-[#f7f2ea]/60 p-2.5 rounded-lg border border-amber-900/5">
                {gameState.trades.map((tr, index) => (
                  <div key={index} className="flex justify-between items-center border-b border-amber-900/5 pb-1 last:border-none">
                    <span>
                      🤝 <strong>{ROLE_DETAILS[tr.buyerId].chineseName}</strong> 购得 <strong>{ROLE_DETAILS[tr.sellerId].chineseName}</strong>
                    </span>
                    <span className="font-mono text-amber-950">
                      {tr.amount} 吨 配额 (单价 ${tr.pricePerTon}/吨，耗资 {tr.totalCost} 万)
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="mt-5 pt-3 border-t-2 border-dashed border-amber-900/20 text-[10px] text-slate-600 flex justify-between items-center font-mono">
            <span>结算日期: Year {gameState.year} Market Clearance</span>
            <span className="text-[#8b5a2b] font-bold">状态: 资产自动划付清毕</span>
          </div>
        </div>

        <div className="bg-[#0b1323]/50 border border-slate-800 p-3 rounded-xl flex items-center justify-between gap-4 mt-1">
          <div className="text-[10px] text-slate-400">
            👉 配额及财务资金交割完毕。点击推进以生成本年度的总体 ESG 评级和全盘获胜/败北综合审计报告。
          </div>
          <button
            onClick={handleAdvancePhase}
            className="flex items-center justify-center gap-1.5 font-black uppercase tracking-widest text-[10px] py-3 px-6 bg-gradient-to-r from-yellow-400 to-amber-500 text-slate-950 hover:brightness-105 active:translate-y-0.5 rounded-lg shadow-[0_3px_0_rgba(0,0,0,0.3)] cursor-pointer"
            id="btn-market-confirm"
          >
            <span>生成年度战略业绩报告 →</span>
          </button>
        </div>
      </div>
    );
  };

  const renderActivePhaseContent = () => {
    switch (gameState.currentPhase) {
      case 'event_reveal':
        return renderEventRevealPhase();
      case 'negotiation_trading':
        return renderNegotiationPhase();
      case 'secret_decision':
        return renderSecretDecisionPhase();
      case 'synchronous_settlement':
        return renderSynchronousSettlementPhase();
      case 'carbon_market_settlement':
        return renderCarbonMarketSettlementPhase();
      default:
        return (
          <div className="text-slate-400 italic text-center py-12">
            战略报告与年度结算加载中...
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-[#110b09] flex flex-col overflow-x-hidden overflow-y-auto lg:overflow-hidden" id="carbon-trader-app">
      {/* 1. Header HUD */}
      <CarbonHUD gameState={gameState} onReset={() => setGameState(null)} />

      {/* 2. Main Board tabletop */}
      <div className="flex-1 table-container flex flex-col justify-start relative px-4 pb-4">
        {/* The felt surface table with shadow */}
        <div className="game-table flex flex-col-reverse lg:flex-row-reverse p-4 lg:p-6 gap-6 relative" id="tabletop-board">
          
          {/* Inner velvet texture style overlay */}
          <div className="absolute inset-0 board-felt pointer-events-none -z-10" />

          {/* Right Column: Stakeholder Rail Seating */}
          <div className="w-full lg:w-72 shrink-0 flex flex-col justify-start gap-4 z-10 overflow-y-auto lg:max-h-[85vh] pr-1 custom-scrollbar">
            <CarbonStakeholderRail
              gameState={gameState}
              activeTargetId={abilityTarget}
              onSelectTarget={setAbilityTarget}
            />
          </div>

          {/* Left/Center Area: Main Board - Single dynamic content block according to stage */}
          <div className="flex-1 flex flex-col justify-start gap-6 z-10 overflow-y-auto lg:max-h-[85vh] pr-1 custom-scrollbar">
            {renderActivePhaseContent()}
          </div>

        </div>
      </div>

      {/* 3. Phase Transition Modals Popup */}
      <CarbonPhaseModal
        phase={gameState.currentPhase}
        gameState={gameState}
        isOpen={!isReportPhase && phaseModalOpen}
        onClose={() => setPhaseModalOpen(false)}
      />

      {/* 4. Annual Ledger Reports Modal (For Report & Game Over states) */}
      <CarbonAnnualReport
        gameState={gameState}
        isOpen={isReportPhase}
        onNextYear={handleReportNext}
      />
    </div>
  );
}
