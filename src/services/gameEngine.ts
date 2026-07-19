/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { DECISION_CARDS, EVENT_CARDS, INITIAL_ROLES_STATE } from '../constants';
import {
  CarbonMarketTrade,
  DecisionCard,
  DecisionOption,
  ESGRating,
  EventCard,
  GameLog,
  GameMode,
  GamePhase,
  GameState,
  RoleID,
  RoleState,
} from '../types';

/**
 * Generate a unique ID
 */
function generateId(): string {
  return Math.random().toString(36).substring(2, 11);
}

/**
 * Add a log message to the game state
 */
export function addLog(gameState: GameState, phase: GamePhase | 'system' | RoleID, text: string): GameState {
  const newLog: GameLog = {
    id: generateId(),
    year: gameState.year,
    phase,
    text,
    timestamp: Date.now(),
  };
  return {
    ...gameState,
    logs: [newLog, ...gameState.logs],
  };
}

/**
 * Calculate the overall ESG Score
 * Formula: overallESG = E * 0.4 + S * 0.3 + G * 0.3
 */
export function calculateESGScore(e: number, s: number, g: number): number {
  const score = e * 0.4 + s * 0.3 + g * 0.3;
  return Math.round(score * 10) / 10; // Round to 1 decimal place
}

/**
 * Convert ESG Score to a Rating
 * AAA: 90+
 * AA: 80-89
 * A: 70-79
 * BBB: 60-69
 * BB: 50-59
 * B: 40-49
 * CCC: below 40
 */
export function getESGRating(score: number): ESGRating {
  if (score >= 90) return 'AAA';
  if (score >= 80) return 'AA';
  if (score >= 70) return 'A';
  if (score >= 60) return 'BBB';
  if (score >= 50) return 'BB';
  if (score >= 40) return 'B';
  return 'CCC';
}

/**
 * Calculate Carbon Price
 * Formula: newCarbonPrice = previousCarbonPrice * [1 + ((totalDemand - totalSupply) / totalSupply * 0.1)]
 * Limit: Min 100, Max 800
 * If totalSupply === 0: newCarbonPrice = previousCarbonPrice * 1.2
 */
export function calculateCarbonPrice(previousCarbonPrice: number, totalDemand: number, totalSupply: number): number {
  let newPrice = previousCarbonPrice;
  if (totalSupply === 0) {
    newPrice = previousCarbonPrice * 1.2;
  } else {
    const change = ((totalDemand - totalSupply) / totalSupply) * 0.1;
    newPrice = previousCarbonPrice * (1 + change);
  }
  // Clamp between 100 and 800
  return Math.min(800, Math.max(100, Math.round(newPrice)));
}

/**
 * Calculate Carbon Tax
 * Formula: carbonTax = actualEmissions * currentCarbonPrice * 0.1
 * Unit: HK$10k units (divide by 10,000)
 */
export function calculateCarbonTax(actualEmissions: number, currentCarbonPrice: number): number {
  const taxInHKD = actualEmissions * currentCarbonPrice * 0.1;
  return taxInHKD / 10000; // Convert to HK$10k units (e.g., 240,000 HKD = 24 units)
}

/**
 * Initialize the game state
 */
export function initializeGame(playerRole: RoleID, mode: GameMode): GameState {
  // Deep clone initial role states
  const roles: Record<RoleID, RoleState> = {} as Record<RoleID, RoleState>;
  
  (Object.keys(INITIAL_ROLES_STATE) as RoleID[]).forEach((roleId) => {
    const base = INITIAL_ROLES_STATE[roleId];
    
    // Starting special abilities setup
    const abilities: Record<string, any> = {};
    if (roleId === 'manufacturer') {
      abilities['supply_chain_restructuring'] = {
        id: 'supply_chain_restructuring',
        name: '供应链重组',
        description: '支付 80 万 HK$，本年及以后 Scope 3 排放-20%。每局最多 2 次。',
        usedCount: 0,
        maxUses: 2,
      };
      abilities['cost_optimization'] = {
        id: 'cost_optimization',
        name: '成本优化',
        description: '支付 50 万 HK$，运营成本永久-10%，但若未同步披露，G 评分-5。每局最多 2 次。',
        usedCount: 0,
        maxUses: 2,
      };
    } else if (roleId === 'bank') {
      abilities['green_loan'] = {
        id: 'green_loan',
        name: '绿色贷款',
        description: '向企业或能源公司发放贷款，借款方绿色投资成本-15%。每局最多 3 次。',
        usedCount: 0,
        maxUses: 3,
      };
      abilities['climate_risk_pricing'] = {
        id: 'climate_risk_pricing',
        name: '气候风险定价',
        description: '对高排放或披露不足玩家提高融资成本 20%。每局最多 2 次。',
        usedCount: 0,
        maxUses: 2,
      };
    } else if (roleId === 'energy') {
      abilities['energy_transition'] = {
        id: 'energy_transition',
        name: '能源转型',
        description: '每投资 100 万 HK$，绿电比例+15%，化石比例-15%，碳排放-15%。每局最多 2 次。',
        usedCount: 0,
        maxUses: 2,
      };
      abilities['electricity_price_adjustment'] = {
        id: 'electricity_price_adjustment',
        name: '电价调整',
        description: '本年能源电价上调或下调 10%，影响制造企业和基金收益。每局最多 1 次。',
        usedCount: 0,
        maxUses: 1,
      };
    } else if (roleId === 'esg_fund') {
      abilities['shareholder_engagement'] = {
        id: 'shareholder_engagement',
        name: '股东施压',
        description: '要求被投企业披露或整改，成功则目标 G 评分+10。每局最多 2 次。',
        usedCount: 0,
        maxUses: 2,
      };
      abilities['capital_flow'] = {
        id: 'capital_flow',
        name: '资本流向',
        description: '提升高 ESG 企业估值 15%，低 ESG 企业融资成本+10%。每局最多 1 次。',
        usedCount: 0,
        maxUses: 1,
      };
    } else if (roleId === 'government') {
      abilities['carbon_tax_adjustment'] = {
        id: 'carbon_tax_adjustment',
        name: '碳税调整',
        description: '调整碳税系数 20%，影响所有排放主体的碳税负担。每局最多 1 次。',
        usedCount: 0,
        maxUses: 1,
      };
      abilities['green_subsidy'] = {
        id: 'green_subsidy',
        name: '绿色补贴',
        description: '为合规绿色项目补贴 30% 成本。每局最多 2 次。',
        usedCount: 0,
        maxUses: 2,
      };
      abilities['emission_limit'] = {
        id: 'emission_limit',
        name: '排放限制',
        description: '限制高排放企业产能，本年其收入-10%，但其排放量也下降-15%。每局最多 1 次。',
        usedCount: 0,
        maxUses: 1,
      };
    } else if (roleId === 'ngo_media') {
      abilities['greenwash_investigation'] = {
        id: 'greenwash_investigation',
        name: '漂绿调查',
        description: '调查一个有漂绿标记的玩家，基础成功率 70%。每局最多 2 次。',
        usedCount: 0,
        maxUses: 2,
      };
      abilities['media_exposure'] = {
        id: 'media_exposure',
        name: '媒体曝光',
        description: '被证实违规玩家声誉-30，G 评分-10。每局最多 2 次。',
        usedCount: 0,
        maxUses: 2,
      };
      abilities['social_movement'] = {
        id: 'social_movement',
        name: '社会运动',
        description: '触发公众抗议，高排放企业收入-10%，政府稳定度-5。每局最多 1 次。',
        usedCount: 0,
        maxUses: 1,
      };
    }

    roles[roleId] = {
      roleId,
      ...base,
      isAI: roleId !== playerRole,
      abilities,
    } as RoleState;
  });

  // Create & shuffle events deck
  const eventsDeck = EVENT_CARDS.map(c => c.id);
  for (let i = eventsDeck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [eventsDeck[i], eventsDeck[j]] = [eventsDeck[j], eventsDeck[i]];
  }

  // Set up decision deck grouping by category
  const decisionDeck: Record<string, string[]> = {
    energy: DECISION_CARDS.filter(c => c.category === 'energy').map(c => c.id),
    supply_chain: DECISION_CARDS.filter(c => c.category === 'supply_chain').map(c => c.id),
    social: DECISION_CARDS.filter(c => c.category === 'social').map(c => c.id),
    finance: DECISION_CARDS.filter(c => c.category === 'finance').map(c => c.id),
    governance: DECISION_CARDS.filter(c => c.category === 'governance').map(c => c.id),
  };

  // Shuffle decision sub-decks
  Object.keys(decisionDeck).forEach((category) => {
    const arr = decisionDeck[category];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
  });

  const initialEventId = eventsDeck.pop() || 'EV-P01';
  const currentEvent = EVENT_CARDS.find(c => c.id === initialEventId) || EVENT_CARDS[0];

  let state: GameState = {
    gameMode: mode,
    year: 1,
    currentPhase: 'event_reveal',
    carbonPrice: 300, // HK$300/ton starts
    globalCarbonCap: 100000, // 100k tons
    marketActivity: 50,
    globalSocialTrust: 70,
    roles,
    currentEvent,
    eventsDeck,
    eventsHistory: [initialEventId],
    decisionDeck: decisionDeck as Record<any, string[]>,
    currentDecisions: {} as Record<RoleID, DecisionCard | null>,
    trades: [],
    logs: [],
    playerRoleId: playerRole,
    winnerIds: [],
    defeatedIds: {} as Record<RoleID, string>,
  };

  state = addLog(state, 'system', `游戏初始化成功。您扮演的岗位是: ${roles[playerRole].name}。当前处于第 1 年。`);
  state = addLog(state, 'event_reveal', `首年气候/政策事件揭晓: 【${currentEvent.name}】 - ${currentEvent.description}`);

  // Draft first year decision cards for each role
  state = draftDecisionCards(state);

  return state;
}

/**
 * Draw a decision card for each role based on their logical category
 */
function draftDecisionCards(state: GameState): GameState {
  const currentDecisions = { ...state.currentDecisions };
  const updatedDeck = { ...state.decisionDeck };

  const roleCategories: Record<RoleID, string[]> = {
    manufacturer: ['supply_chain', 'energy', 'governance'],
    energy: ['energy', 'supply_chain', 'governance'],
    bank: ['finance', 'governance', 'social'],
    esg_fund: ['finance', 'governance', 'social'],
    government: ['governance', 'social', 'finance'],
    ngo_media: ['social', 'governance', 'finance'],
  };

  (Object.keys(state.roles) as RoleID[]).forEach((roleId) => {
    // Pick an available category for this role
    const categories = roleCategories[roleId];
    let card: DecisionCard | null = null;

    for (const cat of categories) {
      const deck = updatedDeck[cat];
      if (deck && deck.length > 0) {
        const cardId = deck.pop()!;
        card = DECISION_CARDS.find(c => c.id === cardId) || null;
        if (card) break;
      }
    }

    currentDecisions[roleId] = card;
  });

  return {
    ...state,
    currentDecisions,
    decisionDeck: updatedDeck,
  };
}

/**
 * Apply Event Card effects
 */
export function applyEventCard(gameState: GameState): GameState {
  if (!gameState.currentEvent) return gameState;

  let state = { ...gameState };
  const event = state.currentEvent;

  state = addLog(state, 'event_reveal', `结算事件效果: 【${event.name}】`);

  const updatedRoles = { ...state.roles };

  switch (event.id) {
    case 'EV-P01': // 碳税升级
      state.carbonPrice = Math.min(800, Math.round(state.carbonPrice * 1.15));
      state = addLog(state, 'event_reveal', `碳税升级导致当期碳价上涨 15% 达到 HK$${state.carbonPrice}/吨。`);
      break;

    case 'EV-P02': // 强制气候披露
      (Object.keys(updatedRoles) as RoleID[]).forEach((rId) => {
        const role = updatedRoles[rId];
        // If they have full disclosure (indicated by high G score or specific decision options chosen previously)
        if (role.esgG >= 65) {
          role.esgG = Math.min(100, role.esgG + 5);
          state = addLog(state, 'event_reveal', `${role.name} 披露充分，治理能力 G 评分+5。`);
        } else {
          role.esgG = Math.max(0, role.esgG - 10);
          state = addLog(state, 'event_reveal', `${role.name} 披露水平不足，治理能力 G 评分-10。`);
        }
      });
      break;

    case 'EV-P03': // 绿色补贴窗口
      state = addLog(state, 'event_reveal', `本期所有绿色和转型决策费用享受绿色补贴优惠。`);
      break;

    case 'EV-P04': // 供应链审查
      // Check Manufacturer
      const mRole = updatedRoles['manufacturer'];
      if (mRole.esgG < 65) {
        mRole.esgS = Math.max(0, mRole.esgS - 10);
        mRole.greenwashingMarkers += 1;
        state = addLog(state, 'event_reveal', `制造企业由于未能穿透审计供应链，社会责任 S 评分-10，并获得 1 个漂绿风险标记。`);
      } else {
        state = addLog(state, 'event_reveal', `制造企业凭借优秀的供应链治理表现通过了联合审查。`);
      }
      break;

    case 'EV-M01': // 消费者环保运动
      (Object.keys(updatedRoles) as RoleID[]).forEach((rId) => {
        const role = updatedRoles[rId];
        if (rId === 'manufacturer' || rId === 'energy') {
          const rating = getESGRating(calculateESGScore(role.esgE, role.esgS, role.esgG));
          if (rating === 'AAA' || rating === 'AA' || rating === 'A') {
            role.funds += 80; // 80万 HK$ income boost
            state = addLog(state, 'event_reveal', `${role.name} 凭借卓越的环保名誉，获得消费者绿色溢价，现金+80万。`);
          }
          if (role.greenwashingMarkers > 0) {
            state = addLog(state, 'event_reveal', `${role.name} 存在漂绿标记，引发消费者警惕与舆情调查。`);
            state = handleGreenwashingInvestigation(state, rId);
          }
        }
      });
      break;

    case 'EV-M02': // 绿色技术突破
      state = addLog(state, 'event_reveal', `科技突破，本年度所有绿色基建/能效改造投资决策成本-25%。`);
      break;

    case 'EV-M03': // 能源价格冲击
      (Object.keys(updatedRoles) as RoleID[]).forEach((rId) => {
        const role = updatedRoles[rId];
        if (rId === 'manufacturer') {
          // Check transition progress
          const energyRole = updatedRoles['energy'];
          const costBoost = energyRole.greenElecRatio >= 50 ? 20 : 50; // Cost increases
          role.funds = Math.max(0, role.funds - costBoost);
          state = addLog(state, 'event_reveal', `高能源价格冲击下，制造企业生产运营成本被迫增加 ${costBoost} 万。`);
        }
      });
      break;

    case 'EV-C01': // 极端高温
      const eRole = updatedRoles['energy'];
      eRole.funds += 100; // Peak energy revenue HK$100万
      state = addLog(state, 'event_reveal', `高温用电高峰使能源公司获得额外电费收益+100万。`);
      if (eRole.fossilEnergyRatio > 50) {
        eRole.esgE = Math.max(0, eRole.esgE - 5);
        state = addLog(state, 'event_reveal', `由于过度依赖高排放化石电厂调峰，能源公司环境 E 评分-5。`);
      }
      break;

    case 'EV-C02': // 供应链中断
      const manufacturer = updatedRoles['manufacturer'];
      // Check if Manufacturer completed Restructuring (ability or card)
      const hasRestructured = manufacturer.abilities['supply_chain_restructuring'].usedCount > 0 || manufacturer.esgS >= 70;
      if (!hasRestructured) {
        manufacturer.funds = Math.max(0, manufacturer.funds - 80);
        state = addLog(state, 'event_reveal', `极端天气击穿未重组的货运节点，制造企业损失 80 万现金收益。`);
      } else {
        state = addLog(state, 'event_reveal', `得益于前瞻性的供应链重组，制造企业成功避开本轮物流中断风暴。`);
      }
      break;

    case 'EV-C03': // 生态与公众压力
      const govt = updatedRoles['government'];
      const ngo = updatedRoles['ngo_media'];
      
      // All high emissions players suffer reputation hit
      const emitterM = updatedRoles['manufacturer'];
      const emitterE = updatedRoles['energy'];
      emitterM.reputation = Math.max(0, emitterM.reputation - 5);
      
      ngo.publicInfluence = Math.min(100, ngo.publicInfluence + 5);
      state = addLog(state, 'event_reveal', `环境危机唤醒了大众环境关切：制造企业声誉-5，NGO & 媒体公众影响力+5。`);
      break;
  }

  state.roles = updatedRoles;
  return state;
}

/**
 * Handle anti-greenwashing investigation initiated by NGO or active events
 */
export function handleGreenwashingInvestigation(gameState: GameState, targetRoleId: RoleID): GameState {
  let state = { ...gameState };
  const target = state.roles[targetRoleId];
  
  if (target.greenwashingMarkers <= 0) {
    state = addLog(state, 'system', `调查中止：${target.name} 并无任何可能包含漂绿嫌疑的行为标记。`);
    return state;
  }

  state = addLog(state, 'system', `NGO/媒体启动对 ${target.name} 疑似漂绿事件的合规穿透调查！`);

  // Simple dice roll / probability check. Base chance is 70% success.
  // Success rate is adjusted by NGO investigationAbility
  const ngo = state.roles['ngo_media'];
  const baseRate = 0.7;
  const modifier = (ngo.investigationAbility - 50) * 0.005;
  const finalSuccessChance = Math.min(0.95, Math.max(0.3, baseRate + modifier));

  const isSuccess = Math.random() < finalSuccessChance;

  const targetState = { ...target };

  if (isSuccess) {
    targetState.greenwashingMarkers = Math.max(0, targetState.greenwashingMarkers - 1);
    targetState.greenwashingScandals += 1;
    targetState.esgG = Math.max(0, targetState.esgG - 15);
    targetState.reputation = Math.max(0, targetState.reputation - 30);
    
    // Financial impact
    targetState.funds = Math.max(0, targetState.funds - 80); // Fine: HK$80万

    state = addLog(
      state,
      'ngo_media',
      `🚨 【漂绿指控做实！】${targetState.name} 的宣传披露被证实存在蓄意漂绿伪造。该席位合规治理评分-15分，声誉-30，强制课以合规罚款80万。当前累计确证的漂绿丑闻：${targetState.greenwashingScandals} 次。`
    );
  } else {
    // False alarm or investigation failed
    ngo.trust = Math.max(0, ngo.trust - 10);
    targetState.reputation = Math.min(100, targetState.reputation + 5);
    state = addLog(
      state,
      'ngo_media',
      `🔍 【调查未见实据】${targetState.name} 成功完成合规释疑。NGO / 媒体因证据不实导致公众合理信誉度-10，而 ${targetState.name} 的信誉与社会声誉则反增+5。`
    );
  }

  state.roles[targetRoleId] = targetState;
  state.roles['ngo_media'] = ngo;
  return state;
}

/**
 * Apply selected decision card option
 */
export function applyDecisionCard(gameState: GameState, roleId: RoleID, cardId: string, optionId: string): GameState {
  let state = { ...gameState };
  const role = { ...state.roles[roleId] };
  const card = DECISION_CARDS.find(c => c.id === cardId);
  if (!card) return state;

  const option = card.options.find(o => o.id === optionId);
  if (!option) return state;

  // Calculate actual cost (check for discounts e.g. EV-P03 / EV-M02)
  let actualCost = option.cost;
  if (state.currentEvent?.id === 'EV-P03' && (card.category === 'energy' || card.category === 'supply_chain')) {
    actualCost = Math.round(actualCost * 0.7); // 30% off
  } else if (state.currentEvent?.id === 'EV-M02' && (card.category === 'energy' || cardId === 'DC-F08')) {
    actualCost = Math.round(actualCost * 0.75); // 25% off
  }

  // Deduct cost from funds
  role.funds = Math.round((role.funds - actualCost) * 10) / 10;

  state = addLog(state, 'synchronous_settlement', `${role.name} 实施了决策【${card.name} - ${option.name}】，支出资金 ${actualCost} 万。`);

  // Apply general and role-specific consequences based on chosen card
  applyOptionConsequences(role, card, option, state);

  // Mark decision as recorded
  role.selectedDecisionId = cardId;
  role.selectedOptionId = optionId;

  state.roles[roleId] = role;
  return state;
}

/**
 * Apply consequences of the chosen decision option to the player state
 */
function applyOptionConsequences(role: RoleState, card: DecisionCard, option: DecisionOption, state: GameState) {
  // Add Greenwashing Markers if any
  if (option.greenwashingRisk) {
    const isHighRisk = option.id === 'C' && card.id === 'DC-F05';
    const markersToAdd = isHighRisk ? 2 : 1;
    role.greenwashingMarkers += markersToAdd;
    state.logs = [{
      id: generateId(),
      year: state.year,
      phase: 'synchronous_settlement',
      text: `⚠️ ${role.name} 由于该项目透明度不足，累积了 ${markersToAdd} 个漂绿嫌疑标记。`,
      timestamp: Date.now()
    }, ...state.logs];
  }

  // Parse card-specific numeric effects
  switch (card.id) {
    case 'DC-E01': // 绿电采购
      if (option.id === 'A') {
        role.esgE = Math.max(0, role.esgE - 10);
      } else if (option.id === 'B') {
        role.esgE = Math.min(100, role.esgE + 5);
        role.emissions = Math.round(role.emissions * 0.92);
      } else if (option.id === 'C') {
        role.esgE = Math.min(100, role.esgE + 20);
        role.emissions = Math.round(role.emissions * 0.80);
      }
      break;

    case 'DC-E02': // 储能系统
      if (option.id === 'B') {
        role.emissions = Math.round(role.emissions * 0.90);
      } else if (option.id === 'C') {
        role.emissions = Math.round(role.emissions * 0.75);
      }
      break;

    case 'DC-E03': // 碳捕集技术
      if (option.id === 'B') {
        role.emissions = Math.round(role.emissions * 0.70); // reduce emissions by 30%
      } else if (option.id === 'C') {
        role.emissions = Math.round(role.emissions * 0.50); // reduce emissions by 50%
        role.esgE = Math.min(100, role.esgE + 15);
      }
      break;

    case 'DC-E04': // 氢能转型
      if (option.id === 'B') {
        role.esgE = Math.min(100, role.esgE + 8);
        role.emissions = Math.round(role.emissions * 0.90);
      } else if (option.id === 'C') {
        role.esgE = Math.min(100, role.esgE + 20);
        role.emissions = Math.round(role.emissions * 0.75);
      }
      break;

    case 'DC-E05': // 微电网建设
      if (option.id === 'B') {
        role.esgE = Math.min(100, role.esgE + 10);
      } else if (option.id === 'C') {
        role.esgE = Math.min(100, role.esgE + 20);
      }
      break;

    case 'DC-E06': // 能效改造
      if (option.id === 'C') {
        role.esgE = Math.min(100, role.esgE + 12);
      }
      break;

    case 'DC-E07': // 低碳产品线
      if (option.id === 'B') {
        role.esgE = Math.min(100, role.esgE + 5);
        role.funds += 30; // boost income
      } else if (option.id === 'C') {
        role.esgE = Math.min(100, role.esgE + 15);
        role.funds += 80;
      }
      break;

    case 'DC-E08': // 循环材料采购
      if (option.id === 'B') {
        role.esgE = Math.min(100, role.esgE + 8);
      } else if (option.id === 'C') {
        role.esgE = Math.min(100, role.esgE + 18);
      }
      break;

    case 'DC-E09': // 供应链审计
      if (option.id === 'B') {
        role.esgG = Math.min(100, role.esgG + 5);
      } else if (option.id === 'C') {
        role.esgG = Math.min(100, role.esgG + 15);
        role.greenwashingMarkers = Math.max(0, role.greenwashingMarkers - 1);
      }
      break;

    case 'DC-S01': // 供应商替换
      if (option.id === 'B') {
        role.esgS = Math.min(100, role.esgS + 10);
      } else if (option.id === 'C') {
        role.esgS = Math.min(100, role.esgS + 15);
        role.emissions = Math.round(role.emissions * 0.85); // emissions -15%
      }
      break;

    case 'DC-E10': // 自然基解决方案
      if (option.id === 'B') {
        role.reputation = Math.min(100, role.reputation + 8);
      } else if (option.id === 'C') {
        role.emissions = Math.round(role.emissions * 0.85); // offset 15%
      }
      break;

    case 'DC-S02': // 员工培训
      if (option.id === 'B') {
        role.esgS = Math.min(100, role.esgS + 5);
      } else if (option.id === 'C') {
        role.esgS = Math.min(100, role.esgS + 15);
      }
      break;

    case 'DC-S03': // 社区共创
      if (option.id === 'B') {
        role.reputation = Math.min(100, role.reputation + 5);
      } else if (option.id === 'C') {
        role.esgS = Math.min(100, role.esgS + 12);
        const govt = state.roles['government'];
        govt.socialStability = Math.min(100, govt.socialStability + 5);
      }
      break;

    case 'DC-S04': // 公平转型
      if (option.id === 'B') {
        role.esgS = Math.min(100, role.esgS + 8);
      } else if (option.id === 'C') {
        role.esgS = Math.min(100, role.esgS + 18);
        const govt = state.roles['government'];
        govt.socialStability = Math.min(100, govt.socialStability + 5);
      }
      break;

    case 'DC-S05': // 消费者教育
      if (option.id === 'B') {
        role.funds += 25;
      } else if (option.id === 'C') {
        role.reputation = Math.min(100, role.reputation + 12);
        const ngo = state.roles['ngo_media'];
        ngo.publicInfluence = Math.min(100, ngo.publicInfluence + 5);
      }
      break;

    case 'DC-F01': // 绿色债券
      if (option.id === 'B') {
        role.esgG = Math.min(100, role.esgG + 2);
      }
      break;

    case 'DC-F02': // 基金投资
      if (option.id === 'B') {
        role.riskLevel = Math.max(0, role.riskLevel - 5);
      }
      break;

    case 'DC-F05': // 绿色营销
      if (option.id === 'A') {
        role.reputation = Math.min(100, role.reputation + 5);
      } else if (option.id === 'B') {
        role.reputation = Math.min(100, role.reputation + 10);
      } else if (option.id === 'C') {
        role.reputation = Math.min(100, role.reputation + 20);
      }
      break;

    case 'DC-F07': // 资产撤资
      if (option.id === 'B') {
        role.riskLevel = Math.max(0, role.riskLevel - 10);
      } else if (option.id === 'C') {
        role.reputation = Math.max(0, role.reputation - 10);
        // ESG Fund gets image boost
        const esgFund = state.roles['esg_fund'];
        esgFund.publicInfluence = Math.min(100, (esgFund.publicInfluence || 0) + 10);
      }
      break;

    case 'DC-F08': // ESG平台
      if (option.id === 'B') {
        role.esgG = Math.min(100, role.esgG + 8);
      } else if (option.id === 'C') {
        role.esgG = Math.min(100, role.esgG + 15);
      }
      break;

    case 'DC-F09': // ESG尽调
      if (option.id === 'C') {
        role.esgG = Math.min(100, role.esgG + 10);
        role.riskLevel = Math.max(0, role.riskLevel - 10);
      }
      break;

    case 'DC-F10': // 绿色基金研发
      if (option.id === 'C') {
        role.publicInfluence = Math.min(100, (role.publicInfluence || 0) + 5);
      }
      break;

    case 'DC-G01': // ESG披露级
      if (option.id === 'A') {
        role.esgG = Math.max(0, role.esgG - 5);
      } else if (option.id === 'B') {
        role.esgG = Math.min(100, role.esgG + 10);
      } else if (option.id === 'C') {
        role.esgG = Math.min(100, role.esgG + 20);
      }
      break;

    case 'DC-G02': // 董事会气候
      if (option.id === 'B') {
        role.esgG = Math.min(100, role.esgG + 8);
      } else if (option.id === 'C') {
        role.esgG = Math.min(100, role.esgG + 15);
      }
      break;

    case 'DC-G03': // 内部碳价
      if (option.id === 'B') {
        role.esgG = Math.min(100, role.esgG + 5);
      } else if (option.id === 'C') {
        role.emissions = Math.round(role.emissions * 0.90);
      }
      break;

    case 'DC-G04': // 反漂绿
      if (option.id === 'B') {
        role.greenwashingMarkers = Math.max(0, role.greenwashingMarkers - 1);
      } else if (option.id === 'C') {
        role.greenwashingMarkers = Math.max(0, role.greenwashingMarkers - 2);
        role.esgG = Math.min(100, role.esgG + 10);
      }
      break;

    case 'DC-G05': // 数据源
      if (option.id === 'B') {
        role.esgG = Math.min(100, role.esgG + 8);
      } else if (option.id === 'C') {
        role.esgG = Math.min(100, role.esgG + 15);
      }
      break;
  }
}

/**
 * Apply special abilities
 */
export function applyAbility(gameState: GameState, roleId: RoleID, abilityId: string, targetRoleId?: RoleID): GameState {
  let state = { ...gameState };
  const role = { ...state.roles[roleId] };
  const ability = role.abilities[abilityId];

  if (!ability) return state;
  if (ability.usedCount >= ability.maxUses) {
    state = addLog(state, 'system', `技能使用失败：${ability.name} 达到每局次数上限。`);
    return state;
  }

  ability.usedCount += 1;
  state = addLog(state, 'system', `🚀 ${role.name} 激活了专属技能【${ability.name}】！`);

  const updatedRoles = { ...state.roles };
  updatedRoles[roleId] = role;

  switch (abilityId) {
    case 'supply_chain_restructuring':
      // Deduct 80万 HK$
      role.funds = Math.max(0, role.funds - 80);
      // Reduce Scope 3 emissions permanently (we model this as reducing emissions by 20% in code)
      role.emissions = Math.round(role.emissions * 0.80);
      state = addLog(state, 'synchronous_settlement', `制造企业支付 80 万重整供应链，其 Scope 3 排放量永久降低 20% (降至 ${role.emissions} 吨)。`);
      break;

    case 'cost_optimization':
      // Deduct 50万 HK$
      role.funds = Math.max(0, role.funds - 50);
      // Operational cost discount. If not disclosed, G-5.
      if (role.esgG < 60) {
        role.esgG = Math.max(0, role.esgG - 5);
        state = addLog(state, 'synchronous_settlement', `制造企业推行暗箱式成本优化，削减了多笔环境开支：资金支出 50 万，但引发治理质疑 (G-5)。`);
      } else {
        state = addLog(state, 'synchronous_settlement', `制造企业推行透明化成本优化：支出 50 万，后续非必要开支精简。`);
      }
      break;

    case 'green_loan':
      if (targetRoleId && (targetRoleId === 'manufacturer' || targetRoleId === 'energy')) {
        const borrower = updatedRoles[targetRoleId];
        borrower.funds += 100; // Provide liquidity
        role.funds -= 100; // Deduct loan funds from bank pool
        role.greenLoanBalance += 100;
        state = addLog(state, 'synchronous_settlement', `银行发放绿色专项低息贷款给 ${borrower.name}，补充 100 万现金作为其低碳研发流动资金。`);
      }
      break;

    case 'climate_risk_pricing':
      if (targetRoleId) {
        const target = updatedRoles[targetRoleId];
        // High emissions / low disclosure penalty
        if (target.emissions > 7000 || target.esgG < 60) {
          target.funds = Math.max(0, target.funds - 40);
          role.funds += 40; // Penalty/Higher premium captured by Bank
          state = addLog(state, 'synchronous_settlement', `银行将高气候违约率注入价格基准，使 ${target.name} 被迫增加 40 万融资附加费。`);
        } else {
          state = addLog(state, 'synchronous_settlement', `银行对 ${target.name} 开展气候压力测试：合格，无惩罚。`);
        }
      }
      break;

    case 'energy_transition':
      role.funds = Math.max(0, role.funds - 100);
      role.greenElecRatio = Math.min(100, role.greenElecRatio + 15);
      role.fossilEnergyRatio = Math.max(0, role.fossilEnergyRatio - 15);
      role.emissions = Math.round(role.emissions * 0.85); // -15% carbon
      state = addLog(state, 'synchronous_settlement', `能源公司投入 100 万全面建设新能源电网：绿电比上升至 ${role.greenElecRatio}%，化石电降至 ${role.fossilEnergyRatio}%，排放直降 15%。`);
      break;

    case 'electricity_price_adjustment':
      // Adjust electricity pricing. Affect others
      state = addLog(state, 'synchronous_settlement', `能源公司强行将碳边境税成本折算进上网电价，令其本期利润边际提高 10%。`);
      break;

    case 'shareholder_engagement':
      if (targetRoleId) {
        const target = updatedRoles[targetRoleId];
        target.esgG = Math.min(100, target.esgG + 10);
        state = addLog(state, 'synchronous_settlement', `ESG 基金作为大股东施加战略压力，逼迫 ${target.name} 强化内控合规审计，治理度 G 提升 10 点。`);
      }
      break;

    case 'capital_flow':
      state = addLog(state, 'synchronous_settlement', `ESG 基金公开调高对绿色科技股票的配置比例，带动资本大盘上涨。`);
      break;

    case 'carbon_tax_adjustment':
      state = addLog(state, 'synchronous_settlement', `政府启动临时碳边境税立法草案，强化宏观减排威慑。`);
      break;

    case 'green_subsidy':
      if (targetRoleId) {
        const target = updatedRoles[targetRoleId];
        target.funds += 30; // 30万 HK$ cash subsidy
        state.roles['government'].subsidyBudget = Math.max(0, state.roles['government'].subsidyBudget - 30);
        state = addLog(state, 'synchronous_settlement', `政府为 ${target.name} 绿色工程核发了财政绿色补贴基金，支持现金 30 万。`);
      }
      break;

    case 'emission_limit':
      if (targetRoleId) {
        const target = updatedRoles[targetRoleId];
        target.emissions = Math.round(target.emissions * 0.85); // -15% emissions
        target.funds = Math.max(0, target.funds - 40); // production caps reduce revenue
        state = addLog(state, 'synchronous_settlement', `政府对高能耗企业 ${target.name} 采取强制限电限产令：迫使其排放直接下降 15%，但也折损部分产能 (其现金-40万)。`);
      }
      break;

    case 'greenwash_investigation':
      if (targetRoleId) {
        state = handleGreenwashingInvestigation(state, targetRoleId);
      }
      break;

    case 'media_exposure':
      if (targetRoleId) {
        const target = updatedRoles[targetRoleId];
        if (target.greenwashingMarkers > 0) {
          target.reputation = Math.max(0, (target.reputation || 0) - 30);
          target.esgG = Math.max(0, target.esgG - 10);
          state = addLog(state, 'ngo_media', `📰 【头条爆料！】NGO 媒体将 ${target.name} 的温室气体漏报事件推上头条，引发公众猛烈抗议 (名誉-30, G-10)。`);
        } else {
          state = addLog(state, 'ngo_media', `📰 媒体发布对 ${target.name} 的低碳专题报导：中规中矩。`);
        }
      }
      break;

    case 'social_movement':
      const emitter = updatedRoles['manufacturer'];
      const government = updatedRoles['government'];
      emitter.funds = Math.max(0, emitter.funds - 50); // Loss due to boycott
      government.socialStability = Math.max(0, government.socialStability - 5);
      state = addLog(state, 'ngo_media', `📣 NGO 媒体联合环保倡议团队发起「地球一小时」不消费抗议，致使制造企业营业额缩水 50 万，政府社会稳定度-5。`);
      break;
  }

  state.roles = updatedRoles;
  return state;
}

/**
 * Perform Carbon Market Settlement Phase
 */
export function settleCarbonMarket(gameState: GameState): GameState {
  let state = { ...gameState };
  state = addLog(state, 'carbon_market_settlement', `【开始碳交易市场结算】`);

  const roles = { ...state.roles };
  const trades: CarbonMarketTrade[] = [];

  // Emitters are Manufacturer and Energy Company
  // They are buyers if emissions > allowance, and sellers if emissions < allowance
  // Other roles like Bank (1000 allowance) and ESG Fund (500 allowance) can sell their unused allowances
  // Government & NGO/Media have 0 allowances and do not participate directly

  const participants: Array<{ roleId: RoleID; netPosition: number }> = [];

  (Object.keys(roles) as RoleID[]).forEach((roleId) => {
    const role = roles[roleId];
    if (roleId === 'government' || roleId === 'ngo_media') {
      role.carbonAllowance = 0; // Government and NGO do not hold allowances
      return;
    }
    const netPosition = role.carbonAllowance - role.emissions;
    participants.push({ roleId, netPosition });
  });

  const buyers = participants.filter(p => p.netPosition < 0); // Need carbon (actual emissions > allowance)
  const sellers = participants.filter(p => p.netPosition > 0); // Have surplus carbon (allowance > actual emissions)

  const totalDemand = buyers.reduce((sum, b) => sum + Math.abs(b.netPosition), 0);
  const totalSupply = sellers.reduce((sum, s) => sum + s.netPosition, 0);

  state = addLog(
    state,
    'carbon_market_settlement',
    `市场核算：当期总缺口 (需求量) ${totalDemand} 吨，总盈余 (供给量) ${totalSupply} 吨。`
  );

  const pricePerTon = state.carbonPrice;

  if (totalSupply >= totalDemand && totalDemand > 0) {
    // Perfect liquidity: Buyers can satisfy 100% of their carbon deficit
    buyers.forEach((b) => {
      const buyerRole = { ...roles[b.roleId] };
      const deficit = Math.abs(b.netPosition);
      const totalCostHKD = deficit * pricePerTon;
      const totalCostUnits = totalCostHKD / 10000; // in HK$10k units

      buyerRole.funds = Math.round((buyerRole.funds - totalCostUnits) * 10) / 10;
      buyerRole.carbonAllowance += deficit; // Covered!

      state = addLog(
        state,
        'carbon_market_settlement',
        `交易成功：${buyerRole.name} 购入 ${deficit} 吨碳配额，支出 ${totalCostUnits} 万，累计配额已补足。`
      );

      // Distribute sales proportionally to sellers
      sellers.forEach((s) => {
        const sellerRole = { ...roles[s.roleId] };
        const share = s.netPosition / totalSupply;
        const soldAmount = deficit * share;
        const revenueHKD = soldAmount * pricePerTon;
        const revenueUnits = revenueHKD / 10000;

        sellerRole.funds = Math.round((sellerRole.funds + revenueUnits) * 10) / 10;
        sellerRole.carbonAllowance -= soldAmount;

        trades.push({
          buyerId: b.roleId,
          sellerId: s.roleId,
          amount: Math.round(soldAmount),
          pricePerTon,
          totalCost: Math.round(revenueUnits * 10) / 10,
        });

        roles[s.roleId] = sellerRole;
      });

      roles[b.roleId] = buyerRole;
    });
  } else if (totalSupply < totalDemand && totalDemand > 0) {
    // Shortage: Emitters can only cover a fraction of their deficit
    buyers.forEach((b) => {
      const buyerRole = { ...roles[b.roleId] };
      const deficit = Math.abs(b.netPosition);
      const coveredAmount = deficit * (totalSupply / totalDemand);
      const remainingDeficit = deficit - coveredAmount;

      // Pay for covered portion
      const costHKD = coveredAmount * pricePerTon;
      const costUnits = costHKD / 10000;
      buyerRole.funds = Math.round((buyerRole.funds - costUnits) * 10) / 10;
      buyerRole.carbonAllowance += coveredAmount;

      // MUST pay carbon tax for the remaining deficit
      // Formula: carbonTax = remainingDeficit * currentCarbonPrice * 0.1
      const taxUnits = calculateCarbonTax(remainingDeficit, pricePerTon);
      buyerRole.funds = Math.round((buyerRole.funds - taxUnits) * 10) / 10;

      state = addLog(
        state,
        'carbon_market_settlement',
        `配额不足：${buyerRole.name} 仅抢购到 ${Math.round(coveredAmount)} 吨配额 (支出 ${Math.round(costUnits * 10) / 10} 万)。剩余 ${Math.round(remainingDeficit)} 吨超标缺口被迫折算缴纳碳税：罚金支出 ${Math.round(taxUnits * 10) / 10} 万。`
      );

      // Sellers sell all of their surpluses
      sellers.forEach((s) => {
        const sellerRole = { ...roles[s.roleId] };
        const share = s.netPosition / totalSupply;
        const soldAmount = coveredAmount * share;
        const revenueHKD = soldAmount * pricePerTon;
        const revenueUnits = revenueHKD / 10000;

        sellerRole.funds = Math.round((sellerRole.funds + revenueUnits) * 10) / 10;
        sellerRole.carbonAllowance = 0; // Sold out

        trades.push({
          buyerId: b.roleId,
          sellerId: s.roleId,
          amount: Math.round(soldAmount),
          pricePerTon,
          totalCost: Math.round(revenueUnits * 10) / 10,
        });

        roles[s.roleId] = sellerRole;
      });

      roles[b.roleId] = buyerRole;
    });
  } else {
    state = addLog(state, 'carbon_market_settlement', `市场行情平稳，无超标企业需要购配额。`);
  }

  // Calculate new carbon price for the next year
  const nextPrice = calculateCarbonPrice(state.carbonPrice, totalDemand, totalSupply);
  state.carbonPrice = nextPrice;

  state = addLog(
    state,
    'carbon_market_settlement',
    `【碳结算完成】供需博弈驱动下，下一年碳市场指导指导价被更新为: HK$${nextPrice}/吨。`
  );

  state.roles = roles;
  state.trades = trades;

  return state;
}

/**
 * Handle turn progression (AI choices and phase advancement)
 */
export function advancePhase(gameState: GameState): GameState {
  let state = { ...gameState };
  const current = state.currentPhase;

  // Ensure overall ESG metrics are recalculated for every phase transition
  (Object.keys(state.roles) as RoleID[]).forEach((roleId) => {
    const r = state.roles[roleId];
    const score = calculateESGScore(r.esgE, r.esgS, r.esgG);
    // Sync esg score or trigger updates
  });

  if (current === 'event_reveal') {
    state.currentPhase = 'negotiation_trading';
    state = addLog(state, 'negotiation_trading', `进入多方合作与商讨阶段。在此阶段，可以使用专属技能或商定协同交易。`);
  } else if (current === 'negotiation_trading') {
    // Draft card if somehow not set
    state.currentPhase = 'secret_decision';
    state = addLog(state, 'secret_decision', `进入决策表决阶段。所有岗位均需要在此阶段选定本年最重要的低碳决策。`);
  } else if (current === 'secret_decision') {
    // 1. Run AI selections first
    (Object.keys(state.roles) as RoleID[]).forEach((roleId) => {
      const role = state.roles[roleId];
      if (role.isAI) {
        const aiChoice = chooseAIDecision(state, roleId);
        if (aiChoice) {
          state = applyDecisionCard(state, roleId, aiChoice.decisionId, aiChoice.optionId);
        }
      }
    });

    state.currentPhase = 'synchronous_settlement';
    state = addLog(state, 'synchronous_settlement', `所有岗位已提交低碳决策，进入项目效果同步结算。`);
  } else if (current === 'synchronous_settlement') {
    // 2. Perform global event effects & carbon market trades
    state = applyEventCard(state);
    state.currentPhase = 'carbon_market_settlement';
    state = settleCarbonMarket(state);
  } else if (current === 'carbon_market_settlement') {
    state.currentPhase = 'annual_report';
    state = checkVictoryAndFailure(state);
    state = addLog(state, 'annual_report', `年度大盘盘点：请审阅您岗位在本年度的转型成果。`);
  } else if (current === 'annual_report') {
    // Year-end report progression
    const maxYears = state.gameMode === 'quick' ? 2 : 3;
    const isGameOver = state.year >= maxYears;

    if (isGameOver) {
      state.currentPhase = 'game_over';
      state = addLog(state, 'game_over', `【游戏结束】感谢您完成本次双碳智汇博弈！`);
    } else {
      // Advance to next year
      state.year += 1;
      state.currentPhase = 'event_reveal';
      
      // Decapitalize global cap by 5%
      state.globalCarbonCap = Math.round(state.globalCarbonCap * 0.95);

      // Pull new event
      const nextEventId = state.eventsDeck.pop();
      if (nextEventId) {
        state.currentEvent = EVENT_CARDS.find(c => c.id === nextEventId) || EVENT_CARDS[0];
        state.eventsHistory.push(nextEventId);
      } else {
        state.currentEvent = EVENT_CARDS[0];
      }

      state = addLog(state, 'system', `--- 进入第 ${state.year} 年 ---`);
      state = addLog(state, 'event_reveal', `第 ${state.year} 年气候/政策事件揭晓: 【${state.currentEvent.name}】 - ${state.currentEvent.description}`);

      // Save previous statistics
      (Object.keys(state.roles) as RoleID[]).forEach((roleId) => {
        const r = state.roles[roleId];
        r.lastYearFunds = r.funds;
        r.lastYearEmissions = r.emissions;
        r.lastYearEsg = calculateESGScore(r.esgE, r.esgS, r.esgG);
        if (roleId === 'manufacturer') {
          r.lastYearReputation = r.reputation;
        }
      });

      // Draft new decision cards
      state = draftDecisionCards(state);
    }
  }

  return state;
}

/**
 * AI Decision Maker Engine based on Strategy Profiles
 */
export function chooseAIDecision(state: GameState, roleId: RoleID): { decisionId: string; optionId: string } | null {
  const card = state.currentDecisions[roleId];
  if (!card) return null;

  const role = state.roles[roleId];
  const strategy = role.aiStrategy;

  // Default selection is 'A' (lowest cost)
  let bestOptionId = 'A';

  if (strategy === 'conservative') {
    // Avoid greenwashing risk, select cheapest option
    const safeOptions = card.options.filter(o => !o.greenwashingRisk);
    if (safeOptions.length > 0) {
      // Find one with lowest cost
      const sorted = [...safeOptions].sort((x, y) => x.cost - y.cost);
      bestOptionId = sorted[0].id;
    }
  } else if (strategy === 'transition') {
    // Maximize green/environmental progress (usually option C)
    const optionsWithCost = card.options.filter(o => o.cost <= role.funds);
    if (optionsWithCost.length > 0) {
      // Pick option with highest cost as it usually yields highest E score / emissions reduction
      const sorted = [...optionsWithCost].sort((x, y) => y.cost - x.cost);
      bestOptionId = sorted[0].id;
    } else {
      bestOptionId = 'A';
    }
  } else if (strategy === 'market') {
    // Balance cost and branding/reputation. Tolerates some greenwashing risk if funds are low.
    const affordable = card.options.filter(o => o.cost <= role.funds);
    if (affordable.length > 1) {
      // Pick medium cost option (B)
      bestOptionId = affordable.find(o => o.id === 'B')?.id || 'A';
    } else {
      bestOptionId = 'A';
    }
  } else if (strategy === 'policy') {
    // Prefers governance, disclosure or highly compliant paths
    bestOptionId = card.options.find(o => o.id === 'C')?.id || 'B';
  } else {
    // Random fallback
    const randomIndex = Math.floor(Math.random() * card.options.length);
    bestOptionId = card.options[randomIndex].id;
  }

  return { decisionId: card.id, optionId: bestOptionId };
}

/**
 * Check Victory and Defeat conditions for all roles
 */
export function checkVictoryAndFailure(gameState: GameState): GameState {
  const state = { ...gameState };
  const defeatedIds = { ...state.defeatedIds };
  const winnerIds: RoleID[] = [];

  (Object.keys(state.roles) as RoleID[]).forEach((roleId) => {
    const role = state.roles[roleId];
    const score = calculateESGScore(role.esgE, role.esgS, role.esgG);
    const rating = getESGRating(score);

    // Skip checking roles that are already defeated
    if (defeatedIds[roleId]) return;

    // Defeat Checks (Only apply metrics checks to roles that actually have those metrics!)
    if (roleId === 'manufacturer') {
      // Defeat conditions
      if (role.funds <= 0) {
        defeatedIds[roleId] = '破产：企业现金资源归零，债务断链被迫进行清盘。';
      } else if (rating === 'CCC') {
        defeatedIds[roleId] = '声名狼藉：ESG 评级跌至极值 CCC 级别，被交易所及绿色供应链强制除名。';
      } else if (role.emissions > 10000) {
        defeatedIds[roleId] = '数字红线触线：企业碳排放总量突破 10,000 吨限额红线，面临政府顶格处罚并勒令停产。';
      } else if (role.greenwashingScandals >= 2) {
        defeatedIds[roleId] = '信用崩盘：累积确证 2 起严重漂绿欺诈丑闻，社会合作网络彻底破裂。';
      }

      // Victory conditions
      if (!defeatedIds[roleId]) {
        const win =
          score >= 70 && // ESG rating A or above (score >= 70)
          role.funds > 800 && // positive cumulative profit
          role.emissions <= 5600; // total emissions down by 30% from initial (8000 * 0.7)
        if (win) winnerIds.push(roleId);
      }
    }

    if (roleId === 'bank') {
      if (role.funds <= 0) {
        defeatedIds[roleId] = '资金池耗尽：银行流动性指标暴雷。';
      } else if (rating === 'CCC') {
        defeatedIds[roleId] = '信誉扫地：金融体系 ESG 评级跌至 CCC。';
      } else if (role.riskLevel > 80) {
        defeatedIds[roleId] = '系统性金融风险：整体抗冲击风险等级突破 80，引发挤兑恐慌。';
      } else if (role.greenwashingScandals >= 2) {
        defeatedIds[roleId] = '绿色洗钱丑闻：合规核查确证 2 起漂绿贷款放行，执照被监管部门暂扣。';
      }

      if (!defeatedIds[roleId]) {
        const win = role.funds > 2000 && role.riskLevel <= 35;
        if (win) winnerIds.push(roleId);
      }
    }

    if (roleId === 'energy') {
      if (role.funds <= 0) {
        defeatedIds[roleId] = '企业破产：缺乏新能源转型及常规维护现金。';
      } else if (rating === 'CCC') {
        defeatedIds[roleId] = '声誉崩塌：ESG 评级跌至 CCC，遭各大绿电投融资平台剔除。';
      } else if (role.fossilEnergyRatio >= 100) {
        defeatedIds[roleId] = '转型彻底失败：化石能源发电占比高达 100%，被碳交易网强制切断。';
      } else if (role.greenwashingScandals >= 2) {
        defeatedIds[roleId] = '能源造假丑闻：2 起确证的碳指标造假，面临全面电网重组重罚。';
      }

      if (!defeatedIds[roleId]) {
        const win = role.greenElecRatio >= 60 && role.funds > 1000 && score >= 70;
        if (win) winnerIds.push(roleId);
      }
    }

    if (roleId === 'esg_fund') {
      if (role.funds <= 0) {
        defeatedIds[roleId] = '基金穿仓：净值跌至爆仓线以下。';
      } else if (rating === 'CCC') {
        defeatedIds[roleId] = '伪绿惩戒：ESG 评级跌至 CCC。';
      } else if (role.portfolioEsg < 50) {
        defeatedIds[roleId] = '受托责任崩塌：投资组合平均 ESG 评级跌破 B 以下（评分 < 50），导致赎回狂潮。';
      } else if (role.greenwashingScandals >= 2) {
        defeatedIds[roleId] = '黑石化丑闻：2 次投资虚假标签项目穿透曝光，行业准入被取缔。';
      }

      if (!defeatedIds[roleId]) {
        const win = role.funds > 1500 && role.portfolioEsg >= 70;
        if (win) winnerIds.push(roleId);
      }
    }

    if (roleId === 'government') {
      if (role.socialStability < 40) {
        defeatedIds[roleId] = '社会动荡：民意基础跌破 40，因环境次生灾害与电费暴涨爆发大规模市民抗议。';
      } else if (role.greenwashingScandals >= 2) {
        defeatedIds[roleId] = '政策危机：政府两次背书虚假减排数据，信用彻底破产，内阁宣布重组。';
      }

      if (!defeatedIds[roleId]) {
        const mRole = state.roles['manufacturer'];
        const win = role.socialStability >= 65 && mRole.emissions <= 6000;
        if (win) winnerIds.push(roleId);
      }
    }

    if (roleId === 'ngo_media') {
      if (role.trust < 45) {
        defeatedIds[roleId] = '公信力丧失：舆情信任度跌破 45 下限，因多次证据不实的误报被行业全面边缘化。';
      } else if (role.greenwashingScandals >= 2) {
        defeatedIds[roleId] = '敲诈风暴：媒体两次被证实合谋勒索企业，公信力彻底崩盘，被监管吊销执照。';
      }

      if (!defeatedIds[roleId]) {
        const win = role.publicInfluence >= 85 && role.trust >= 70;
        if (win) winnerIds.push(roleId);
      }
    }
  });

  state.defeatedIds = defeatedIds;
  state.winnerIds = winnerIds;

  return state;
}
