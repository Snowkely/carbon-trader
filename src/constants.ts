/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { DecisionCard, EventCard, RoleID, RoleState } from './types';

export const INITIAL_ROLES_STATE: Record<RoleID, Omit<RoleState, 'roleId' | 'abilities'>> = {
  manufacturer: {
    name: '制造企业 (Manufacturer)',
    isAI: false,
    aiStrategy: 'conservative',
    funds: 800, // HK$800万
    emissions: 8000, // 8,000 tons/year
    carbonAllowance: 6000, // 6,000 tons/year
    esgE: 55, // BB initial rating (55 score)
    esgS: 55,
    esgG: 55,
    reputation: 50,
    riskLevel: 0,
    greenLoanBalance: 0,
    fossilEnergyRatio: 0,
    greenElecRatio: 0,
    esgPreference: 0,
    portfolioEsg: 0,
    cashReturn: 0,
    policyInfluence: 0,
    socialStability: 0,
    subsidyBudget: 0,
    publicInfluence: 0,
    investigationAbility: 0,
    trust: 0,
    actionResources: 0,
    greenwashingMarkers: 0,
    greenwashingScandals: 0
  },
  bank: {
    name: '银行 (Bank)',
    isAI: true,
    aiStrategy: 'market',
    funds: 2000, // Fund pool: HK$2,000万
    emissions: 0,
    carbonAllowance: 1000, // 1,000 tons/year
    esgE: 75, // A initial rating (75 score)
    esgS: 75,
    esgG: 75,
    reputation: 0,
    riskLevel: 50,
    greenLoanBalance: 0,
    fossilEnergyRatio: 0,
    greenElecRatio: 0,
    esgPreference: 0,
    portfolioEsg: 0,
    cashReturn: 0,
    policyInfluence: 0,
    socialStability: 0,
    subsidyBudget: 0,
    publicInfluence: 0,
    investigationAbility: 0,
    trust: 0,
    actionResources: 0,
    greenwashingMarkers: 0,
    greenwashingScandals: 0
  },
  energy: {
    name: '能源公司 (Energy Company)',
    isAI: true,
    aiStrategy: 'transition',
    funds: 1000, // HK$1,000万
    emissions: 10000, // default high emission
    carbonAllowance: 5000, // 5,000 tons/year
    esgE: 65, // BBB initial rating (65 score)
    esgS: 65,
    esgG: 65,
    reputation: 0,
    riskLevel: 0,
    greenLoanBalance: 0,
    fossilEnergyRatio: 80, // 80% fossil energy
    greenElecRatio: 20, // 20% green energy
    esgPreference: 0,
    portfolioEsg: 0,
    cashReturn: 0,
    policyInfluence: 0,
    socialStability: 0,
    subsidyBudget: 0,
    publicInfluence: 0,
    investigationAbility: 0,
    trust: 0,
    actionResources: 0,
    greenwashingMarkers: 0,
    greenwashingScandals: 0
  },
  esg_fund: {
    name: 'ESG 基金 (ESG Fund)',
    isAI: true,
    aiStrategy: 'policy',
    funds: 1500, // Investment funds: HK$1,500万
    emissions: 0,
    carbonAllowance: 500, // 500 tons/year
    esgE: 75, // A initial rating (75 score)
    esgS: 75,
    esgG: 75,
    reputation: 0,
    riskLevel: 0,
    greenLoanBalance: 0,
    fossilEnergyRatio: 0,
    greenElecRatio: 0,
    esgPreference: 80,
    portfolioEsg: 75, // Portfolio rating initial score (A)
    cashReturn: 0,
    policyInfluence: 0,
    socialStability: 0,
    subsidyBudget: 0,
    publicInfluence: 0,
    investigationAbility: 0,
    trust: 0,
    actionResources: 0,
    greenwashingMarkers: 0,
    greenwashingScandals: 0
  },
  government: {
    name: '政府 (Government)',
    isAI: true,
    aiStrategy: 'policy',
    funds: 0,
    emissions: 0,
    carbonAllowance: 0, // No direct carbon allowances
    esgE: 70,
    esgS: 70,
    esgG: 70,
    reputation: 0,
    riskLevel: 0,
    greenLoanBalance: 0,
    fossilEnergyRatio: 0,
    greenElecRatio: 0,
    esgPreference: 0,
    portfolioEsg: 0,
    cashReturn: 0,
    policyInfluence: 100,
    socialStability: 70,
    subsidyBudget: 300, // HK$300万 budget
    publicInfluence: 0,
    investigationAbility: 0,
    trust: 0,
    actionResources: 0,
    greenwashingMarkers: 0,
    greenwashingScandals: 0
  },
  ngo_media: {
    name: 'NGO / 媒体 (NGO & Media)',
    isAI: true,
    aiStrategy: 'random',
    funds: 0,
    emissions: 0,
    carbonAllowance: 0, // No direct carbon allowances
    esgE: 75,
    esgS: 75,
    esgG: 75,
    reputation: 0,
    riskLevel: 0,
    greenLoanBalance: 0,
    fossilEnergyRatio: 0,
    greenElecRatio: 0,
    esgPreference: 0,
    portfolioEsg: 0,
    cashReturn: 0,
    policyInfluence: 0,
    socialStability: 0,
    subsidyBudget: 0,
    publicInfluence: 80,
    investigationAbility: 60,
    trust: 75,
    actionResources: 3,
    greenwashingMarkers: 0,
    greenwashingScandals: 0
  }
};

export const ROLE_DETAILS: Record<RoleID, {
  chineseName: string;
  englishName: string;
  description: string;
  victoryConditions: string[];
  defeatConditions: string[];
  abilitiesInfo: Array<{ name: string; desc: string; maxUses: number }>;
}> = {
  manufacturer: {
    chineseName: '制造企业',
    englishName: 'Manufacturer',
    description: '传统高排放企业，在利润、碳成本、供应链压力和披露要求之间完成转型。',
    victoryConditions: [
      'ESG 评级达到 A 或以上 (分数 >= 70)',
      '累计利润为正 (funds > 800)',
      '总排放较初始下降 30% (emissions <= 5600)',
      '完成至少 2 项真实转型行动'
    ],
    defeatConditions: [
      '连续两年净利润为负',
      'ESG 评级跌至 CCC (分数 < 40)',
      '企业年排放量突破 10,000 吨 (数字红线)'
    ],
    abilitiesInfo: [
      { name: '供应链重组', desc: '支付 80 万 HK$，本年及以后 Scope 3 排放 -20%；每局最多 2 次。', maxUses: 2 },
      { name: '成本优化', desc: '支付 50 万 HK$，运营成本永久 -10%，但若未同步披露，G 评分 -5；每局最多 2 次。', maxUses: 2 }
    ]
  },
  bank: {
    chineseName: '银行',
    englishName: 'Bank',
    description: '绿色融资提供方，需要平衡收益、信用风险和被投企业的转型质量。',
    victoryConditions: [
      '投资收益为正且排名前二',
      '绿色贷款占比不低于 40%',
      '风险等级不高于 35'
    ],
    defeatConditions: [
      '连续两年净利润为负',
      'ESG 评级跌至 CCC (分数 < 40)',
      '金融体系风险等级突破 80'
    ],
    abilitiesInfo: [
      { name: '绿色贷款', desc: '向企业或能源公司发放 3% 低息贷款，借款方绿色投资成本 -15%；每局最多 3 次。', maxUses: 3 },
      { name: '气候风险定价', desc: '对高排放或披露不足玩家提高融资成本 20%；每局最多 2 次。', maxUses: 2 }
    ]
  },
  energy: {
    chineseName: '能源公司',
    englishName: 'Energy Company',
    description: '能源供应与转型主体，通过绿电、储能和化石资产退出影响全局碳成本。',
    victoryConditions: [
      '绿电比例达到 60% 或以上',
      '累计利润为正 (funds > 1000)',
      'ESG 评级达到 A 或以上'
    ],
    defeatConditions: [
      '连续两年净利润为负',
      'ESG 评级跌至 CCC (分数 < 40)',
      '化石能源比例达到 100%'
    ],
    abilitiesInfo: [
      { name: '能源转型', desc: '每投资 100 万 HK$，绿电比例 +15%，Scope 2 排放因子下降；每局最多 2 次。', maxUses: 2 },
      { name: '电价调整', desc: '本年能源价格上调或下调 10%，影响制造企业和基金收益；每局 1 次。', maxUses: 1 }
    ]
  },
  esg_fund: {
    chineseName: 'ESG 基金',
    englishName: 'ESG Fund',
    description: '资本市场推动者，通过投资、投票和撤资改变企业行为。',
    victoryConditions: [
      '投资回报率为正且排名前二',
      '组合平均 ESG 不低于 A (分数 >= 70)',
      '成功推动至少 2 家企业改善 ESG'
    ],
    defeatConditions: [
      '连续两年净利润为负',
      'ESG 评级跌至 CCC (分数 < 40)',
      '投资组合 ESG 评级跌至 B 以下 (分数 < 50)'
    ],
    abilitiesInfo: [
      { name: '股东施压', desc: '要求被投企业披露或整改，成功则目标 G +10；每局最多 2 次。', maxUses: 2 },
      { name: '资本流向', desc: '提升高 ESG 企业估值 15%，低 ESG 企业融资成本 +10%；每局最多 1 次。', maxUses: 1 }
    ]
  },
  government: {
    chineseName: '政府',
    englishName: 'Government',
    description: '政策制定者，需要在减排、产业竞争力和社会稳定之间取舍。',
    victoryConditions: [
      '全国排放下降 20% (emissions <= 40000)',
      '社会稳定度不低于 65',
      '至少推出 1 项有效绿色政策'
    ],
    defeatConditions: [
      '社会稳定度跌破 40 (民怨爆发导致局势失控)'
    ],
    abilitiesInfo: [
      { name: '碳税调整', desc: '调整碳税系数 20%，影响所有排放主体；每局最多 1 次。', maxUses: 1 },
      { name: '绿色补贴', desc: '为合规绿色项目补贴 30%；每局最多 2 次。', maxUses: 2 },
      { name: '排放限制', desc: '限制高排放企业产能，本年其收入 -10%、排放 -15%；每局最多 1 次。', maxUses: 1 }
    ]
  },
  ngo_media: {
    chineseName: 'NGO / 媒体',
    englishName: 'NGO & Media',
    description: '公共监督者，通过调查、曝光和公众倡议抑制漂绿。',
    victoryConditions: [
      '成功揭露至少 1 起漂绿或促成 2 次真实披露改进',
      '公众影响力达到 85 或以上',
      '推动至少 1 项环保政策'
    ],
    defeatConditions: [
      '公众信任度跌破 45 (失去公信力而被边缘化)'
    ],
    abilitiesInfo: [
      { name: '漂绿调查', desc: '调查一个有漂绿标记的玩家，基础成功率 70%；每局最多 2 次。', maxUses: 2 },
      { name: '媒体曝光', desc: '被证实违规玩家声誉 -30、G -10；每局最多 2 次。', maxUses: 2 },
      { name: '社会运动', desc: '触发公众抵制，高排放企业收入 -10%，政府稳定度 -5；每局最多 1 次。', maxUses: 1 }
    ]
  }
};

export const EVENT_CARDS: EventCard[] = [
  // Policy events
  {
    id: 'EV-P01',
    name: '碳税升级 (Carbon Tax Upgrade)',
    type: 'policy',
    description: '政府大幅上调碳税征收范围，强化碳排约束力。',
    effectText: '本年碳税系数+30%，碳价+15%；高排放玩家短期压力上升。'
  },
  {
    id: 'EV-P02',
    name: '强制气候披露 (Mandatory Climate Disclosure)',
    type: 'policy',
    description: '气候危机严重，监管部门出台新规强制要求企业完整披露 Scope 1/2/3 碳足迹。',
    effectText: '所有企业必须披露 Scope 1/2/3；披露不足者 G-10，完整披露者 G+5。'
  },
  {
    id: 'EV-P03',
    name: '绿色补贴窗口 (Green Subsidy Window)',
    type: 'policy',
    description: '政府出台限时绿色投资和清洁技术转型财政补贴政策。',
    effectText: '本年绿色投资和转型决策成本-30%；若政府选择提供全额补贴，社会稳定度+5。'
  },
  {
    id: 'EV-P04',
    name: '供应链审查 (Supply Chain Review)',
    type: 'policy',
    description: '多国海关和行业协会联合展开供应链环境与人权合规性核查。',
    effectText: '制造企业或相关玩家若未审计供应链，S-10 并获得 1 个漂绿风险提示。'
  },
  // Market events
  {
    id: 'EV-M01',
    name: '消费者环保运动 (Consumer Environmental Movement)',
    type: 'market',
    description: '年轻消费群体在各大社交平台发起「绿色消费革命」，抵制高能耗与非环保产品。',
    effectText: '声誉在 70 以上的企业玩家本年收入+10%；拥有任意漂绿标记的企业将立即接受一次漂绿调查判定。'
  },
  {
    id: 'EV-M02',
    name: '绿色技术突破 (Green Technology Breakthrough)',
    type: 'market',
    description: '科研机构联合宣布在低成本固态电池与工业碳捕集材料上取得关键突破。',
    effectText: '下一次绿电、储能、能效改造或数据披露投资的决策成本降低 25%。'
  },
  {
    id: 'EV-M03',
    name: '能源价格冲击 (Energy Price Shock)',
    type: 'market',
    description: '地缘政治冲突引发传统化石能源供应链严重阻断，天然气与煤炭价格狂飙。',
    effectText: '本期常规能源运营成本增加 20%；绿电比例高于 50% 的转型领先玩家本期成本仅增加 5%。'
  },
  // Climate events
  {
    id: 'EV-C01',
    name: '极端高温 (Extreme Heat)',
    type: 'climate',
    description: '世纪级厄尔尼诺事件来袭，全球夏季电网超负荷，化石能源满负荷运转。',
    effectText: '能源需求急速上升，能源公司收入+10%；但化石能源比例高于 50% 的玩家 E 评分-5。'
  },
  {
    id: 'EV-C02',
    name: '供应链中断 (Supply Chain Disruption)',
    type: 'climate',
    description: '罕见超级台风横扫全球关键海运枢纽，港口关闭，原材料运输延误。',
    effectText: '未完成供应链重组或供应链审计的制造企业玩家本年收入-10%；已完成重组或审计者不受影响。'
  },
  {
    id: 'EV-C03',
    name: '生态与公众压力 (Ecology & Public Pressure)',
    type: 'climate',
    description: '环境灾难（大范围珊瑚白化与林火）引发公众悲观情绪。',
    effectText: '所有高碳排玩家声誉-5；NGO & 媒体的公众影响力直接 +5。'
  }
];

export const DECISION_CARDS: DecisionCard[] = [
  // ENERGY (DC-E01 to DC-E06)
  {
    id: 'DC-E01',
    name: '绿电采购 (Green Electricity Procurement)',
    category: 'energy',
    options: [
      { id: 'A', name: '维持传统能源', cost: 0, effectText: '成本最低，但 E 评分-10' },
      { id: 'B', name: '混合能源', cost: 15, effectText: '成本增加 15 万 HK$，E 评分+5，碳排放-8%' },
      { id: 'C', name: '100%绿电', cost: 40, effectText: '成本增加 40 万 HK$，E 评分+20，碳排放-20%' }
    ]
  },
  {
    id: 'DC-E02',
    name: '储能系统 (Energy Storage System)',
    category: 'energy',
    options: [
      { id: 'A', name: '不投资', cost: 0, effectText: '保持现金不变' },
      { id: 'B', name: '基础储能', cost: 30, effectText: '投资 30 万 HK$，碳排放-10%，降低 20% 能源波动损失' },
      { id: 'C', name: 'AI 智能储能', cost: 60, effectText: '投资 60 万 HK$，碳排放-25%，降低 50% 能源波动损失' }
    ]
  },
  {
    id: 'DC-E03',
    name: '碳捕集技术 (Carbon Capture Technology)',
    category: 'energy',
    options: [
      { id: 'A', name: '不投资', cost: 0, effectText: '保持现状，不实施任何碳捕集' },
      { id: 'B', name: 'CCS 系统', cost: 80, effectText: '投资 80 万 HK$，Scope 1 碳排放-30%' },
      { id: 'C', name: 'DAC 直接空捕', cost: 120, effectText: '投资 120 万 HK$，Scope 1 碳排放-50%，E 评分+15' }
    ]
  },
  {
    id: 'DC-E04',
    name: '氢能转型 (Hydrogen Transition)',
    category: 'energy',
    options: [
      { id: 'A', name: '维持现状', cost: 0, effectText: '不开发氢能' },
      { id: 'B', name: '蓝氢技术 (化石重整+捕集)', cost: 50, effectText: '投资 50 万 HK$，E 评分+8，排放-10%' },
      { id: 'C', name: '绿氢技术 (电解水制氢)', cost: 100, effectText: '投资 100 万 HK$，E 评分+20，排放-25%' }
    ]
  },
  {
    id: 'DC-E05',
    name: '微电网建设 (Microgrid Construction)',
    category: 'energy',
    options: [
      { id: 'A', name: '传统电网', cost: 0, effectText: '不升级微电网' },
      { id: 'B', name: '智能微电网', cost: 40, effectText: '投资 40 万 HK$，E 评分+10' },
      { id: 'C', name: 'AI 能源网络', cost: 80, effectText: '投资 80 万 HK$，E 评分+20，停电与极端天气风险免疫' }
    ]
  },
  {
    id: 'DC-E06',
    name: '能效改造 (Energy Efficiency Retrofitting)',
    category: 'energy',
    options: [
      { id: 'A', name: '推迟改造', cost: 0, effectText: '不进行设备升级' },
      { id: 'B', name: '设备硬件升级', cost: 40, effectText: '投资 40 万 HK$，后续运营成本永久-8%' },
      { id: 'C', name: '全流程 AI 优化', cost: 90, effectText: '投资 90 万 HK$，运营成本-15%，E 评分+12' }
    ]
  },

  // SUPPLY CHAIN (DC-E07 to DC-E09, DC-S01)
  {
    id: 'DC-E07',
    name: '低碳产品线 (Low-Carbon Product Line)',
    category: 'supply_chain',
    options: [
      { id: 'A', name: '维持原传统产品', cost: 0, effectText: '不研发低碳产品' },
      { id: 'B', name: '绿色试点产品', cost: 50, effectText: '投资 50 万 HK$，产品收入+5%，E 评分+5' },
      { id: 'C', name: '规模化低碳产品线', cost: 120, effectText: '投资 120 万 HK$，收入+15%，E 评分+15' }
    ]
  },
  {
    id: 'DC-E08',
    name: '循环材料采购 (Recycled Materials)',
    category: 'supply_chain',
    options: [
      { id: 'A', name: '使用原生材料', cost: 0, effectText: '材料成本最低，但无额外环境加分' },
      { id: 'B', name: '30% 循环再生材料', cost: 20, effectText: '投资 20 万 HK$，本年材料成本+5%，E 评分+8' },
      { id: 'C', name: '70% 循环且可闭环材料', cost: 50, effectText: '投资 50 万 HK$，材料成本+15%，E 评分+18，供应链中断风险降低' }
    ]
  },
  {
    id: 'DC-E09',
    name: '供应链审计 (Supply Chain Auditing)',
    category: 'supply_chain',
    options: [
      { id: 'A', name: '不审计供应商', cost: 0, effectText: '零审计成本，但面临潜在的供应链暴雷风险' },
      { id: 'B', name: '随机抽样审计', cost: 20, effectText: '投资 20 万 HK$，G 评分+5' },
      { id: 'C', name: '全链路穿透审计', cost: 60, effectText: '投资 60 万 HK$，G 评分+15，漂绿与违规隐患直接发现 (清除 1 标记)' }
    ]
  },
  {
    id: 'DC-S01',
    name: '供应商环境评级与替换 (Supplier Replacement)',
    category: 'supply_chain',
    options: [
      { id: 'A', name: '维持高碳排供应商', cost: 0, effectText: '成本保持低位，但承受供应链监管风险' },
      { id: 'B', name: '替换为合规绿色供应商', cost: 30, effectText: '替换调整成本 30 万 HK$，S 评分+10' },
      { id: 'C', name: '共建低碳绿色供应链', cost: 70, effectText: '联合投资 70 万 HK$，S 评分+15，碳排放量直接下降 15%' }
    ]
  },

  // SOCIAL (DC-S02 to DC-S05, DC-E10)
  {
    id: 'DC-E10',
    name: '自然基解决方案 (Nature-Based Solutions)',
    category: 'social',
    options: [
      { id: 'A', name: '不投入自然项目', cost: 0, effectText: '没有额外生态投资' },
      { id: 'B', name: '本地生态恢复项目', cost: 30, effectText: '投资 30 万 HK$，声誉+8' },
      { id: 'C', name: '第三方认证碳汇项目', cost: 70, effectText: '投资 70 万 HK$，抵消 15% 实际碳排放（需要全面披露，否则被指漂绿）' }
    ]
  },
  {
    id: 'DC-S02',
    name: '员工绿色转型培训 (Employee Green Training)',
    category: 'social',
    options: [
      { id: 'A', name: '不实施特殊培训', cost: 0, effectText: '不占用培训资金' },
      { id: 'B', name: '技能基础转型培训', cost: 20, effectText: '投资 20 万 HK$，S 评分+5' },
      { id: 'C', name: '建立全员绿色技能学院', cost: 60, effectText: '投资 60 万 HK$，S 评分+15，失业风险及舆情影响大减' }
    ]
  },
  {
    id: 'DC-S03',
    name: '社区绿色共创与咨询 (Community Co-creation)',
    category: 'social',
    options: [
      { id: 'A', name: '不专门参与社区事务', cost: 0, effectText: '保持常规社区运作' },
      { id: 'B', name: '成立社区咨询委员会', cost: 10, effectText: '出资 10 万 HK$，声誉+5' },
      { id: 'C', name: '社区共同治理与共享项目', cost: 40, effectText: '出资 40 万 HK$，S 评分+12，政府社会稳定度+5' }
    ]
  },
  {
    id: 'DC-S04',
    name: '公平转型保障基金 (Just Transition Fund)',
    category: 'social',
    options: [
      { id: 'A', name: '不设立公平保障基金', cost: 0, effectText: '避免直接公益资金流出' },
      { id: 'B', name: '小额低保与转型补贴', cost: 30, effectText: '投资 30 万 HK$，S 评分+8' },
      { id: 'C', name: '系统性转岗与生活支持基金', cost: 80, effectText: '投资 80 万 HK$，S 评分+18，社会稳定度直接+5' }
    ]
  },
  {
    id: 'DC-S05',
    name: '低碳消费者教育 (Consumer Education)',
    category: 'social',
    options: [
      { id: 'A', name: '普通商业销售', cost: 0, effectText: '不做额外环保宣传' },
      { id: 'B', name: '产品低碳贴签与引导', cost: 20, effectText: '出资 20 万 HK$，环保标签使企业收入+5%' },
      { id: 'C', name: '大型互动环保公益活动', cost: 50, effectText: '出资 50 万 HK$，品牌声誉+12，NGO 公众影响力+5' }
    ]
  },

  // FINANCE (DC-F01 to DC-F10)
  {
    id: 'DC-F01',
    name: '绿色债务融资 (Green Bonds)',
    category: 'finance',
    options: [
      { id: 'A', name: '常规普通债务融资', cost: 0, effectText: '常规商业融资，无政策利率优惠' },
      { id: 'B', name: '绿色专项债券', cost: 0, effectText: '借款成本-10% (资金用途受限，强制要求披露绿色项目细节)' },
      { id: 'C', name: '可持续发展挂钩债券 (SLB)', cost: 0, effectText: '借款利率直接-20%，但若年终减排目标未达成，将惩罚性增加利息+10%' }
    ]
  },
  {
    id: 'DC-F02',
    name: '基金 ESG 投资配置 (ESG Investment)',
    category: 'finance',
    options: [
      { id: 'A', name: '不跟进 ESG 概念投资', cost: 0, effectText: '进行常规大盘被动投资' },
      { id: 'B', name: 'ESG 精选主题 ETF', cost: 100, effectText: '配置 100 万 HK$，预计收益率+5%，相比大盘下行波动降低' },
      { id: 'C', name: '深绿影响力风投基金', cost: 200, effectText: '配置 200 万 HK$，预计收益率+15%，但面临一轮完全锁定、无法赎回期' }
    ]
  },
  {
    id: 'DC-F03',
    name: '外部碳信用购买 (Carbon Offsets)',
    category: 'finance',
    options: [
      { id: 'A', name: '不主动购买碳信用抵消', cost: 0, effectText: '全部超排额度将由碳交易市场或重罚补足' },
      { id: 'B', name: '公开碳市场即期购买', cost: 0, effectText: '使用当期市场波动价购买，允许抵消 30% 实际排放' },
      { id: 'C', name: '长期双边抵消协议 (VCM-OTC)', cost: 30, effectText: '锁定 3 年期协议（支付预付款 30 万），最高可抵消 60% 排放' }
    ]
  },
  {
    id: 'DC-F04',
    name: '极端气候风险保险 (Climate Insurance)',
    category: 'finance',
    options: [
      { id: 'A', name: '无气候与自然灾害险', cost: 0, effectText: '若发生气候灾难事件，需独立承担 100% 财产及供应链损失' },
      { id: 'B', name: '基础财产气候综合险', cost: 20, effectText: '本期保费 20 万 HK$，自然灾害突发损失额免除 40%' },
      { id: 'C', name: '巨灾参数天气指数保险', cost: 40, effectText: '本期保费 40 万 HK$，自然灾害突发损失额免除 70%' }
    ]
  },
  {
    id: 'DC-F05',
    name: '绿色营销策略 (Green Marketing)',
    category: 'finance',
    options: [
      { id: 'A', name: '真实客观宣传', cost: 5, effectText: '实事求是披露，品牌声誉小幅稳定+5' },
      { id: 'B', name: '环保强化推广', cost: 15, effectText: '声誉+10；若审计或核查不合规，将具有中度漂绿嫌疑 (获 1 个漂绿标记)', greenwashingRisk: true },
      { id: 'C', name: '「虚假净零」超前口号', cost: 25, effectText: '声誉暴增+20；但包含极高虚假宣传成分 (百分百获得 2 个漂绿标记)', greenwashingRisk: true }
    ]
  },
  {
    id: 'DC-F06',
    name: '绿色信贷工具 (Transition Loans)',
    category: 'finance',
    options: [
      { id: 'A', name: '不申请绿色信贷', cost: 0, effectText: '使用常规银行授信额度' },
      { id: 'B', name: '普通转型支持信贷', cost: 0, effectText: '借款方的绿色投资成本（折算为资金流出）免除 10%' },
      { id: 'C', name: '减排绩效挂钩信贷 (SLL)', cost: 0, effectText: '达成减排目标时双方利息加成各+10%；未达成时双方将遭受高额罚金' }
    ]
  },
  {
    id: 'DC-F07',
    name: '资产撤资与排除策略 (Divestment Strategy)',
    category: 'finance',
    options: [
      { id: 'A', name: '继续持有高碳煤电与化石资产', cost: 0, effectText: '维持当期的高额分红收益' },
      { id: 'B', name: '部分渐进式撤资', cost: 50, effectText: '处置部分煤电资产 50 万，风险等级-10，腾挪资金至新能源' },
      { id: 'C', name: '公开决断，彻底剔除化石资产', cost: 100, effectText: '支付重组清盘成本 100 万，目标声誉-10，但基金公众绿色形象暴涨+10' }
    ]
  },
  {
    id: 'DC-F08',
    name: 'ESG 数字化信息披露平台 (ESG Data Platform)',
    category: 'finance',
    options: [
      { id: 'A', name: '人工线下手工披露', cost: 0, effectText: '零系统成本，但效率低下且容易出错' },
      { id: 'B', name: '采购第三方云数据服务', cost: 30, effectText: '采购年费 30 万 HK$，G 评分+8' },
      { id: 'C', name: '构建 AI 实时合规看板系统', cost: 70, effectText: '一次性开发费 70 万 HK$，G 评分+15，使未来的披露完全免检' }
    ]
  },
  {
    id: 'DC-F09',
    name: 'ESG 尽职调查与穿透 (Due Diligence)',
    category: 'finance',
    options: [
      { id: 'A', name: '基础合规书面审查', cost: 0, effectText: '仅收集表单，防范漂绿能力弱' },
      { id: 'B', name: '增强现场穿透尽调', cost: 20, effectText: '预算 20 万 HK$，投后漂绿及违规暴雷概率削减 50%' },
      { id: 'C', name: '第三方独立保证审计', cost: 50, effectText: '审计费 50 万 HK$，G 评分直接+10，底层投资风险骤降 10' }
    ]
  },
  {
    id: 'DC-F10',
    name: '绿色金融产品研发 (Green Fund Products)',
    category: 'finance',
    options: [
      { id: 'A', name: '维持经典传统金融理财', cost: 0, effectText: '理财产品无特殊绿色标志' },
      { id: 'B', name: '绿色/低碳精选主题基金产品', cost: 40, effectText: '产品研发 40 万 HK$，吸引绿色资金，收益+8%' },
      { id: 'C', name: '碳中和/生物多样性影响力基金', cost: 80, effectText: '产品研发 80 万 HK$，收益率暴增 12%，公众绿色认同感+5' }
    ]
  },

  // GOVERNANCE (DC-G01 to DC-G05)
  {
    id: 'DC-G01',
    name: 'ESG 年度报告披露级别 (ESG Report)',
    category: 'governance',
    options: [
      { id: 'A', name: '最低限度简要披露', cost: 0, effectText: '节省编制成本，但由于信息不透明 G 评分-5' },
      { id: 'B', name: '参照 GRI 框架完整披露', cost: 30, effectText: '编制费用 30 万 HK$，G 评分+10' },
      { id: 'C', name: '第三方鉴证及全标准审计披露', cost: 70, effectText: '专业审计费用 70 万 HK$，G 评分暴增+20' }
    ]
  },
  {
    id: 'DC-G02',
    name: '董事会气候决策机制 (Board Climate Governance)',
    category: 'governance',
    options: [
      { id: 'A', name: '未设立专门决策团队', cost: 0, effectText: '无治理架构额外成本' },
      { id: 'B', name: '常设董事会 ESG 与气候治理委员会', cost: 20, effectText: '日常运营费 20 万 HK$，G 评分+8' },
      { id: 'C', name: '将高管薪酬与科学减排目标(SBTi)绑定', cost: 50, effectText: '推行成本 50 万 HK$，G 评分+15，若年终减排未达标高管扣减 5% 绩效' }
    ]
  },
  {
    id: 'DC-G03',
    name: '企业内部碳定价机制 (Internal Carbon Pricing)',
    category: 'governance',
    options: [
      { id: 'A', name: '不实施内部碳价', cost: 0, effectText: '企业决策时不考虑额外碳成本' },
      { id: 'B', name: '引入虚拟「影子碳价」指导决策', cost: 10, effectText: '系统维护 10 万 HK$，提高环境投资风险预判，G 评分+5' },
      { id: 'C', name: '开征真实「内部碳费」', cost: 40, effectText: '各部门超标收费 (折算成本+10%)，倒逼企业实现碳排放直降 10%' }
    ]
  },
  {
    id: 'DC-G04',
    name: '合规与反漂绿审查体系 (Anti-Greenwashing Review)',
    category: 'governance',
    options: [
      { id: 'A', name: '由常规市场营销部门自审', cost: 0, effectText: '零内部控制审核成本，漂绿自控极弱' },
      { id: 'B', name: '设立首席合规官与法务硬性审查', cost: 20, effectText: '运营费用 20 万 HK$，漂绿指数和风险-1' },
      { id: 'C', name: '推行第三方权威鉴证及外部审计核对', cost: 50, effectText: '认证成本 50 万 HK$，漂绿标记直接-2，且 G 评分+10' }
    ]
  },
  {
    id: 'DC-G05',
    name: 'ESG 数据源可信与透明度 (Data Transparency)',
    category: 'governance',
    options: [
      { id: 'A', name: '仅按年度汇总披露总量', cost: 0, effectText: '数据处理费最低' },
      { id: 'B', name: '细化并披露至厂区与业务线级别', cost: 15, effectText: '数据采集开支 15 万 HK$，G 评分+8' },
      { id: 'C', name: '建立实时开放、公众可验证的数据看板', cost: 40, effectText: '开发成本 40 万 HK$，G 评分+15（注意：若存在假账将瞬间触发全民调查）' }
    ]
  }
];
