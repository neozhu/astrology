'use client';
import { motion } from 'framer-motion';
import type { NatalChart } from '@/lib/astrology/engine';
import { ZODIAC_SYMBOLS } from '@/lib/astrology/engine';

const PLANET_SYMBOLS: Record<string, string> = {
  Sun: '☉', Moon: '☽', Mercury: '☿', Venus: '♀',
  Mars: '♂', Jupiter: '♃', Saturn: '♄',
  Uranus: '♅', Neptune: '♆', Ascendant: 'ASC'
};

const PLANET_NAMES_ZH: Record<string, string> = {
  Sun: '太阳',
  Moon: '月亮',
  Mercury: '水星',
  Venus: '金星',
  Mars: '火星',
  Jupiter: '木星',
  Saturn: '土星',
  Uranus: '天王星',
  Neptune: '海王星',
  Ascendant: '上升',
};

const ZODIAC_NAMES_ZH: Record<string, string> = {
  Aries: '白羊座',
  Taurus: '金牛座',
  Gemini: '双子座',
  Cancer: '巨蟹座',
  Leo: '狮子座',
  Virgo: '处女座',
  Libra: '天秤座',
  Scorpio: '天蝎座',
  Sagittarius: '射手座',
  Capricorn: '摩羯座',
  Aquarius: '水瓶座',
  Pisces: '双鱼座',
};

interface ChartDisplayProps {
  chartData: NatalChart;
  name: string;
}

export default function ChartDisplay({ chartData, name }: ChartDisplayProps) {
  const primaryKeys: (keyof NatalChart)[] = ['Sun', 'Moon', 'Ascendant'];
  const innerKeys: (keyof NatalChart)[] = ['Mercury', 'Venus', 'Mars'];
  const outerKeys: (keyof NatalChart)[] = ['Jupiter', 'Saturn', 'Uranus', 'Neptune'];

  return (
    <div className="space-y-6 w-full">
      <div className="text-center">
        <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-300 to-indigo-200">
          {name}的命盘总览
        </h1>
        <p className="text-slate-400 text-xs mt-1">基于天文计算生成的本命盘</p>
      </div>

      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="grid grid-cols-3 gap-3"
      >
        {primaryKeys.map((p) => {
          const data = chartData[p];
          return (
            <div key={p} className="bg-gradient-to-b from-purple-900/40 to-slate-900/80 border border-purple-500/30 rounded-xl p-4 flex flex-col items-center justify-center relative overflow-hidden">
              <div className="absolute -top-2 -right-2 text-4xl opacity-10 blur-[1px]">{PLANET_SYMBOLS[p]}</div>
              <span className="text-slate-400 text-xs mb-1 tracking-wider">{PLANET_NAMES_ZH[p]}</span>
              <span className="text-3xl mb-1 text-purple-200 drop-shadow-[0_0_8px_rgba(168,85,247,0.5)]">{ZODIAC_SYMBOLS[data.zodiac]}</span>
              <span className="text-sm font-medium text-slate-200">{ZODIAC_NAMES_ZH[data.zodiac]}</span>
              <span className="text-[10px] text-slate-500 mt-1">{Math.floor(data.degree)}°</span>
            </div>
          );
        })}
      </motion.div>

      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3, duration: 0.5 }}
        className="grid grid-cols-2 gap-4"
      >
        <div className="bg-slate-900/50 border border-slate-700/50 rounded-xl p-4">
          <h3 className="text-xs text-slate-400 tracking-wider mb-3 border-b border-slate-700/50 pb-2">内行星</h3>
          <div className="space-y-2">
            {innerKeys.map(p => {
              const data = chartData[p];
              return (
                <div key={p} className="flex justify-between items-center bg-white/5 rounded-lg p-2 text-sm">
                  <span className="flex items-center gap-2 text-slate-300">
                    <span className="text-purple-400">{PLANET_SYMBOLS[p]}</span> {PLANET_NAMES_ZH[p]}
                  </span>
                  <span className="text-slate-300 font-medium">
                    {ZODIAC_SYMBOLS[data.zodiac]} {ZODIAC_NAMES_ZH[data.zodiac]}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-slate-900/50 border border-slate-700/50 rounded-xl p-4">
          <h3 className="text-xs text-slate-400 tracking-wider mb-3 border-b border-slate-700/50 pb-2">外行星</h3>
          <div className="space-y-2">
            {outerKeys.map(p => {
              const data = chartData[p];
              return (
                <div key={p} className="flex justify-between items-center bg-white/5 rounded-lg p-2 text-sm">
                  <span className="flex items-center gap-2 text-slate-300">
                    <span className="text-indigo-400">{PLANET_SYMBOLS[p]}</span> {PLANET_NAMES_ZH[p]}
                  </span>
                  <span className="text-slate-300 font-medium">
                    {ZODIAC_SYMBOLS[data.zodiac]} {ZODIAC_NAMES_ZH[data.zodiac]}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
