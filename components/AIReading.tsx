'use client';

import { useCompletion } from '@ai-sdk/react';
import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Moon } from 'lucide-react';
import type { NatalChart } from '@/lib/astrology/engine';

interface AIReadingProps {
  chartData: NatalChart;
  name: string;
}

export default function AIReading({ chartData, name }: AIReadingProps) {
  const { completion, complete, isLoading } = useCompletion({
    api: '/api/astrology/read',
    streamProtocol: 'text',
  });

  const hasFired = useRef(false);

  useEffect(() => {
    if (!hasFired.current) {
      complete('', { body: { chartData, name } });
      hasFired.current = true;
    }
  }, [chartData, name, complete]);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.5, duration: 0.8 }}
      className="mt-8 w-full bg-slate-900/40 border border-purple-500/20 rounded-2xl p-6 relative overflow-hidden"
    >
      <div className="absolute top-0 right-0 p-4 opacity-10">
        <Moon className="w-24 h-24" />
      </div>
      
      <h2 className="text-xl font-semibold text-purple-300 flex items-center gap-2 mb-4">
        <Sparkles className="w-5 h-5" />
        星象解读
      </h2>
      
      <div className="prose prose-p:text-slate-300 prose-headings:text-purple-200 prose-headings:text-lg prose-headings:mt-6 prose-headings:mb-2 prose-h3:border-b prose-h3:border-purple-500/20 prose-h3:pb-2 leading-relaxed text-sm">
        {completion ? (
          <div dangerouslySetInnerHTML={{ __html: formatMarkdown(completion) }} />
        ) : isLoading ? (
          <div className="flex flex-col gap-3 animate-pulse">
            <div className="h-4 bg-purple-500/10 rounded w-3/4" />
            <div className="h-4 bg-purple-500/10 rounded w-full" />
            <div className="h-4 bg-purple-500/10 rounded w-5/6" />
            <div className="h-4 bg-purple-500/10 rounded w-2/3 mt-4" />
            <div className="h-4 bg-purple-500/10 rounded w-full" />
          </div>
        ) : (
          <p className="text-slate-500 italic">星象正在汇聚，请稍候片刻……</p>
        )}
      </div>
    </motion.div>
  );
}

/** Simple markdown → HTML formatter for headings, bold, and line breaks */
function formatMarkdown(text: string): string {
  let html = text
    // Escape HTML entities
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
  
  // Headings (### before ##)
  html = html.replace(/^### (.+)$/gm, '<h3>$1</h3>');
  html = html.replace(/^## (.+)$/gm, '<h2>$1</h2>');
  // Bold
  html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  // Paragraphs
  html = html.replace(/\n\n+/g, '</p><p>');
  // Single line breaks
  html = html.replace(/\n/g, '<br/>');

  return `<p>${html}</p>`;
}
