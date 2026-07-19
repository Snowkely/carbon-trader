/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type GameMode = 'quick' | 'standard';

export type GamePhase =
  | 'event_reveal'
  | 'negotiation_trading'
  | 'secret_decision'
  | 'synchronous_settlement'
  | 'carbon_market_settlement'
  | 'annual_report'
  | 'game_over';

export type RoleID =
  | 'manufacturer'
  | 'bank'
  | 'energy'
  | 'esg_fund'
  | 'government'
  | 'ngo_media';

export type AIStrategy =
  | 'conservative'
  | 'transition'
  | 'market'
  | 'policy'
  | 'random';

export type DecisionCategory =
  | 'energy'
  | 'finance'
  | 'supply_chain'
  | 'social'
  | 'governance';

export type ESGRating = 'AAA' | 'AA' | 'A' | 'BBB' | 'BB' | 'B' | 'CCC';

export interface Ability {
  id: string;
  name: string;
  description: string;
  usedCount: number;
  maxUses: number;
}

export interface RoleState {
  roleId: RoleID;
  name: string;
  isAI: boolean;
  aiStrategy: AIStrategy;
  funds: number; // in HK$10k units (e.g., 800 = HK$800万)
  emissions: number; // annual emissions (tons/year)
  carbonAllowance: number; // annual carbon allowance (tons/year)
  esgE: number; // 0-100
  esgS: number; // 0-100
  esgG: number; // 0-100
  
  // Role-specific metrics
  reputation: number; // For Manufacturer (starts at 50)
  riskLevel: number; // For Bank (starts at 50, defeat if >80)
  greenLoanBalance: number; // For Bank (starts at 0)
  fossilEnergyRatio: number; // For Energy Company (starts at 80%)
  greenElecRatio: number; // For Energy Company (starts at 20%, win if >=60%)
  esgPreference: number; // For ESG Fund (starts at 80)
  portfolioEsg: number; // For ESG Fund (starts at 75)
  cashReturn: number; // For ESG Fund (starts at 0)
  policyInfluence: number; // For Government (starts at 100)
  socialStability: number; // For Government (starts at 70, defeat if <40)
  subsidyBudget: number; // For Government (starts at 300 = HK$300万)
  publicInfluence: number; // For NGO/Media (starts at 80, win if >=85)
  investigationAbility: number; // For NGO/Media (starts at 60)
  trust: number; // For NGO/Media (starts at 75, defeat if <45)
  actionResources: number; // For NGO/Media (starts at 3)
  
  // Greenwashing system
  greenwashingMarkers: number;
  greenwashingScandals: number; // Number of confirmed greenwashing scandals (defeat if 2)
  
  // Special abilities
  abilities: Record<string, Ability>;

  // Selected choices for the current year decision phase
  selectedDecisionId?: string; // e.g. "DC-E01"
  selectedOptionId?: string; // e.g. "A" | "B" | "C"

  // Records for annual report
  lastYearFunds?: number;
  lastYearEmissions?: number;
  lastYearEsg?: number;
  lastYearReputation?: number;
}

export interface EventOption {
  id: string; // "A" | "B" | "C"
  name: string;
  effectText: string;
}

export interface EventCard {
  id: string; // e.g. "EV-P01"
  name: string;
  type: 'policy' | 'market' | 'climate';
  description: string;
  effectText: string;
  options?: EventOption[];
}

export interface DecisionOption {
  id: string; // "A" | "B" | "C" | "D"
  name: string;
  cost: number; // in HK$10k units
  effectText: string;
  greenwashingRisk?: boolean;
}

export interface DecisionCard {
  id: string; // e.g. "DC-E01"
  name: string;
  category: DecisionCategory;
  options: DecisionOption[];
}

export interface CarbonMarketTrade {
  buyerId: RoleID;
  sellerId: RoleID;
  amount: number; // in tons
  pricePerTon: number; // in HK$
  totalCost: number; // in HK$10k units
}

export interface GameLog {
  id: string;
  year: number;
  phase: GamePhase | 'system' | RoleID;
  text: string;
  timestamp: number;
}

export interface GameState {
  gameMode: GameMode;
  year: number;
  currentPhase: GamePhase;
  carbonPrice: number; // starts at 300, clamped between 100 and 800
  globalCarbonCap: number; // starts at 100000, decreases by 5% each year
  marketActivity: number; // starts at 50
  globalSocialTrust: number; // starts at 70
  roles: Record<RoleID, RoleState>;
  currentEvent: EventCard | null;
  eventsDeck: string[]; // IDs of remaining event cards
  eventsHistory: string[]; // IDs of drawn event cards
  decisionDeck: Record<DecisionCategory, string[]>; // category -> IDs
  currentDecisions: Record<RoleID, DecisionCard | null>; // active decision card for each role this round
  selectedEventOptionId?: string; // for government's/NGO's choice on policy/event
  trades: CarbonMarketTrade[];
  logs: GameLog[];
  playerRoleId: RoleID; // Human player's role
  winnerIds: RoleID[];
  defeatedIds: Record<RoleID, string>; // roleId -> reason
}
