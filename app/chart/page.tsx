import { generateChart } from '@/lib/astrology/engine';
import type { NatalChart } from '@/lib/astrology/engine';
import ChartDisplay from '@/components/ChartDisplay';
import AIReading from '@/components/AIReading';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export default function ChartPage({
  searchParams,
}: {
  searchParams: { [key: string]: string | string[] | undefined };
}) {
  const { date, time, lat, lng, name } = searchParams;

  if (!date || !time || !lat || !lng) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6">
        <p className="text-rose-400 mb-4">缺少出生信息，请重新生成命盘。</p>
        <Link href="/" className="text-purple-400 border border-purple-500/50 px-4 py-2 rounded-lg hover:bg-purple-900/30 transition-all">
          返回首页
        </Link>
      </div>
    );
  }

  // Combine date and time into a Date object
  const dateObj = new Date(`${date}T${time}:00`);
  const latitude = parseFloat(lat as string);
  const longitude = parseFloat(lng as string);
  const userName = (name as string) || '求测者';

  // Compute astrological placements using the custom engine
  const chartData: NatalChart = generateChart(dateObj, latitude, longitude);

  return (
    <main className="min-h-screen flex flex-col items-center p-6 pb-20 relative max-w-2xl mx-auto">
      {/* Background Orbs */}
      <div className="fixed top-20 right-10 w-48 h-48 bg-purple-600 rounded-full mix-blend-multiply filter blur-[100px] opacity-40" />
      <div className="fixed bottom-20 left-10 w-48 h-48 bg-blue-600 rounded-full mix-blend-multiply filter blur-[100px] opacity-30" />

      <div className="w-full relative z-10 flex mb-6">
        <Link href="/" className="text-slate-400 hover:text-purple-300 flex items-center gap-2 transition-colors">
          <ArrowLeft className="w-4 h-4" />
          <span className="text-sm">重新生成命盘</span>
        </Link>
      </div>

      <ChartDisplay chartData={chartData} name={userName} />
      
      <AIReading chartData={chartData} name={userName} />
    </main>
  );
}
