import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface AnimatedMetricProps {
  value: number | string;
  unit?: string;
  prefix?: string;
  formatter?: (val: any) => string;
  className?: string;
}

export default function AnimatedMetric({
  value,
  unit = '',
  prefix = '',
  formatter,
  className = '',
}: AnimatedMetricProps) {
  const [prevValue, setPrevValue] = useState<number | string>(value);
  const [diff, setDiff] = useState<number | null>(null);

  useEffect(() => {
    if (typeof value === 'number' && typeof prevValue === 'number') {
      const difference = value - prevValue;
      if (difference !== 0) {
        setDiff(difference);
        const timer = setTimeout(() => {
          setDiff(null);
          setPrevValue(value);
        }, 3000);
        return () => clearTimeout(timer);
      }
    } else {
      setPrevValue(value);
    }
  }, [value, prevValue]);

  const displayValue = formatter ? formatter(value) : `${prefix}${value}${unit}`;

  return (
    <div className={`relative flex items-center gap-1.5 ${className}`} id={`metric-${prefix}-${unit}`}>
      <span className="font-mono font-bold text-inherit">{displayValue}</span>
      
      <AnimatePresence>
        {diff !== null && (
          <motion.span
            initial={{ opacity: 0, y: diff > 0 ? 10 : -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: diff > 0 ? -10 : 10 }}
            transition={{ duration: 0.4 }}
            className={`absolute right-0 -top-4 text-[10px] font-black font-mono tracking-tighter ${
              diff > 0 ? 'text-emerald-400' : 'text-rose-400'
            }`}
          >
            {diff > 0 ? `+${diff}` : diff}
          </motion.span>
        )}
      </AnimatePresence>
    </div>
  );
}
