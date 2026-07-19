import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Globe, 
  Users, 
  BookOpen, 
  ShieldAlert, 
  TrendingUp, 
  Activity, 
  Award,
  ArrowRight
} from 'lucide-react';
import { GamePhase, GameState } from '../types';

interface CarbonPhaseModalProps {
  phase: GamePhase;
  gameState: GameState;
  onClose: () => void;
  isOpen: boolean;
}

export default function CarbonPhaseModal({
  phase,
  gameState,
  onClose,
  isOpen,
}: CarbonPhaseModalProps) {
  if (!isOpen) return null;

  const getPhaseDetails = (phaseType: GamePhase) => {
    switch (phaseType) {
      case 'event_reveal':
        return {
          title: '🌍 阶段 1：事件公布阶段',
          subtitle: 'Event Reveal Phase',
          desc: '本年度全新的环境背景、政府规制或市场动向正式揭晓！特殊事件将直接对相关角色的初始折算成本、运营损耗或ESG基础积分带来深远扰动。',
          tips: [
            '仔细研读当前生效事件卡的“阶段结算规则”',
            '评判事件对您扮演角色以及大盘可能产生的联动反应',
            '点击按钮，通知六方席位入席并开始协商与交易'
          ],
          btnText: '进入协商合作阶段 (Join Table)',
          icon: <Globe className="w-8 h-8 text-amber-400" />
        };
      case 'negotiation_trading':
        return {
          title: '🤝 阶段 2：协商合作阶段',
          subtitle: 'Negotiation & Trading Phase',
          desc: '本阶段为多方桌面对话及行动触发窗口。各角色可以相互协商：申请银行的绿色贷款、提供财政补贴、发起媒体监督、或行使自己席位的专属能力！',
          tips: [
            '作为制造或能源方，您可以向银行协商申请3%低息绿色贷款，减少绿色改造支出',
            'NGO与媒体代表在此阶段可随时对有“漂绿标记”的玩家发动穿透性核查',
            '可尝试通过大盘底部的“调试工具”点击触发对应席位的专属技能'
          ],
          btnText: '完成讨论，进入独立减排决策',
          icon: <Users className="w-8 h-8 text-amber-400" />
        };
      case 'secret_decision':
        return {
          title: '📝 阶段 3：独立减排决策',
          subtitle: 'Secret Decision Phase',
          desc: '针对本年度的减排战略，企业与各方需秘密做成实质性决策。人类玩家必须在右侧的行动指令卡上点击选定 A/B/C 三项之一进行提交，AI 席位则会自动匹配符合其预设策略的最佳方案。',
          tips: [
            '选项 A 往往免费但会大幅惩罚 E / G 分数，导致未来的披露及碳交易面临困局',
            '选项 B 与 C 提供了优质的环境提升，但需要支出大额现金或带来中度漂绿嫌疑',
            '选择完成后，多方决策将进入后台同步清盘结算'
          ],
          btnText: '提交决策并启动项目同步结算',
          icon: <BookOpen className="w-8 h-8 text-amber-400" />
        };
      case 'synchronous_settlement':
        return {
          title: '⚡️ 阶段 4：项目同步结算',
          subtitle: 'Synchronous Settlement Phase',
          desc: '各方席位本年度制定的减排方案已全数上缴董事会，资金支出流出、ESG 积分、品牌名誉以及绿色资产持有因子正在同步计算并生效。',
          tips: [
            '系统正在统筹各企业真实的减排量与碳排放总量',
            '绿色补贴、贷款和项目减免将在此时统一兑付',
            '请检查左侧审计日志中各方席位的最新资产与财务折旧'
          ],
          btnText: '启动碳交易与税收核对结算',
          icon: <ShieldAlert className="w-8 h-8 text-amber-400" />
        };
      case 'carbon_market_settlement':
        return {
          title: '📈 阶段 5：碳交易与税收结算',
          subtitle: 'Carbon Settlement Phase',
          desc: '全国配额清算中心将核实各排放方的排放总量与配额持有量。碳盈余企业自动卖出，超标排放企业将强制购入配额，若配额不足则将被课以重额碳税罚金。同时，下一年大盘的指导碳价也将由最新的供需状况决定！',
          tips: [
            '交易公式: newPrice = prevPrice * [1 + (供需缺口 / 供给总量) * 0.1]',
            '碳税罚单: carbonTax = 实际排放 * 当期碳价 * 0.1 (HK$1万为标准单位)',
            '核查是否有人因无法支撑罚金或评级狂跌面临出局风险'
          ],
          btnText: '查看年度战略业绩报告',
          icon: <TrendingUp className="w-8 h-8 text-amber-400" />
        };
      case 'annual_report':
        return {
          title: '📊 阶段 6：年度业绩盘点',
          subtitle: 'Annual Report Phase',
          desc: '本年度大盘运行圆满闭盘。董事会已为您编制了极富洞察力的年度经营和 ESG 盘点报告，包括减排成绩单、利润变动、声誉与公信力雷达、以及出局/获胜判定。',
          tips: [
            '认真检查年终的财务变动，规避“连续两年资金为负”的出局红线',
            '核查您的 ESG 综合分数是否正在朝向 A 等级胜利指标靠拢',
            '若大盘仍有剩余年度，请准备跨入下一个崭新的博弈周期'
          ],
          btnText: gameState.year >= (gameState.gameMode === 'quick' ? 2 : 3) ? '大盘对局完赛' : '跨入下一个博弈周期 (Next Year)',
          icon: <Activity className="w-8 h-8 text-amber-400" />
        };
      case 'game_over':
        return {
          title: '🏆 游戏结束 (Game Over)',
          subtitle: 'Victory & Defeat Announcement',
          desc: 'Carbon Trader 净零博弈赛程圆满结束。现在公布所有利益攸关方的获胜/出局报告。多方博弈的结果再次证明：只有兼顾低碳排放、优异 ESG 评级和稳健财务现金流的企业才能取得最后的辉煌。',
          tips: [
            '查看右侧各角色下的详细胜利条件达成状态',
            '点击顶部【重新配置】按钮，可以换用其他岗位或调整模式进行新一轮双碳博弈'
          ],
          btnText: '回到主会场/重置游戏',
          icon: <Award className="w-8 h-8 text-amber-400" />
        };
    }
  };

  const details = getPhaseDetails(phase);

  return (
    <AnimatePresence>
      <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center z-50 p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 30 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 30 }}
          transition={{ type: "spring", duration: 0.5 }}
          className="w-full max-w-xl bg-[#111827] border-4 md:border-[6px] border-amber-600/40 rounded-2xl shadow-[0_30px_60px_rgba(0,0,0,0.8)] overflow-y-auto max-h-[92dvh] custom-scrollbar relative select-none"
          id={`phase-modal-${phase}`}
        >
          {/* Top brass border layout */}
          <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-amber-600 via-amber-400 to-amber-700" />

          <div className="p-6 md:p-8 flex flex-col items-center">
            {/* Round Icon */}
            <div className="w-16 h-16 rounded-full border-4 border-amber-500/30 flex items-center justify-center bg-amber-950/20 mb-4 shadow-inner">
              {details.icon}
            </div>

            {/* Titles */}
            <h2 className="text-xl font-black text-slate-100 text-center uppercase tracking-tight">
              {details.title}
            </h2>
            <span className="text-xs text-amber-500 font-mono tracking-widest uppercase font-bold mt-1 block">
              {details.subtitle}
            </span>

            {/* Paragraph block */}
            <p className="text-xs text-slate-300 text-center leading-relaxed mt-4 bg-slate-950/50 p-4 rounded-xl border border-slate-800">
              {details.desc}
            </p>

            {/* Tips/Requirements Checklist */}
            <div className="w-full mt-6 bg-[#1a2333]/40 border border-slate-800 rounded-xl p-4">
              <h4 className="text-xs font-bold text-amber-400 uppercase tracking-wider mb-2.5">
                📋 席位行动指南 (Guidelines)
              </h4>
              <ul className="space-y-2">
                {details.tips.map((tip, idx) => (
                  <li key={idx} className="text-xs text-slate-300 flex items-start gap-2">
                    <span className="text-amber-500 font-black mt-0.5">•</span>
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Confirm button */}
            <button
              onClick={onClose}
              className="w-full flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-600 active:translate-y-0.5 text-slate-950 font-black uppercase tracking-widest text-xs py-4 px-6 rounded-xl shadow-[0_4px_0_rgba(180,83,9,0.5)] mt-8 transition-all"
              id="btn-phase-confirm"
            >
              <span>{details.btnText}</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
