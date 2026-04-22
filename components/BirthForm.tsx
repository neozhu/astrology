'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { MapPin, Compass, Sparkles, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

export default function BirthForm() {
  const router = useRouter();
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [lat, setLat] = useState<number | null>(null);
  const [lng, setLng] = useState<number | null>(null);
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState('');

  const handleGetLocation = () => {
    setLocating(true);
    setError('');
    if (!navigator.geolocation) {
      setError('当前浏览器不支持定位功能。');
      setLocating(false);
      return;
    }
    
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLat(position.coords.latitude);
        setLng(position.coords.longitude);
        setLocating(false);
      },
      (err) => {
        setError('定位权限被拒绝，请允许获取位置后重试。');
        setLocating(false);
      }
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!date || !time) {
      setError('请填写出生日期和出生时间。');
      return;
    }
    if (lat === null || lng === null) {
      setError('请先获取出生地点坐标，以便生成准确星盘。');
      return;
    }
    
    const params = new URLSearchParams({
      date,
      time,
      lat: lat.toString(),
      lng: lng.toString()
    });
    
    router.push(`/chart?${params.toString()}`);
  };

  return (
    <motion.form 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8 }}
      onSubmit={handleSubmit} 
      className="w-full max-w-md mx-auto space-y-6 bg-white/5 p-6 rounded-2xl backdrop-blur-md border border-purple-500/20 shadow-[-10px_-10px_30px_4px_rgba(88,28,135,0.1),_10px_10px_30px_4px_rgba(45,212,191,0.1)] relative"
    >
      <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-transparent rounded-2xl pointer-events-none" />
      
      <div className="grid grid-cols-2 gap-4 relative z-10">
        <div className="space-y-2">
          <label className="text-sm text-purple-200">出生日期</label>
          <input 
            type="date" 
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full bg-slate-900/50 border border-purple-500/30 rounded-lg px-4 py-3 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all color-scheme-dark"
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm text-purple-200">出生时间</label>
          <input 
            type="time" 
            value={time}
            onChange={(e) => setTime(e.target.value)}
            className="w-full bg-slate-900/50 border border-purple-500/30 rounded-lg px-4 py-3 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all color-scheme-dark"
          />
        </div>
      </div>

      <div className="space-y-2 relative z-10">
        <label className="text-sm text-purple-200">出生地点</label>
        <div className="flex flex-col gap-2">
          {lat && lng ? (
            <div className="flex items-center gap-2 text-emerald-400 bg-emerald-950/30 border border-emerald-500/30 px-4 py-3 rounded-lg">
              <Compass className="w-5 h-5" />
              <span className="text-sm flex-1">已获取坐标。</span>
              <button type="button" onClick={() => { setLat(null); setLng(null); }} className="text-xs text-emerald-300 underline">重置</button>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleGetLocation}
              disabled={locating}
              className="w-full flex items-center justify-center gap-2 bg-slate-900/50 border border-purple-500/50 hover:bg-purple-900/40 rounded-lg px-4 py-3 text-purple-200 transition-all"
            >
              <MapPin className="w-5 h-5" />
              {locating ? '正在获取坐标...' : '获取当前位置坐标'}
            </button>
          )}
          <p className="text-xs text-slate-400">用于精确计算星体落位。</p>
        </div>
      </div>

      {error && (
        <div className="text-rose-400 text-sm flex items-center gap-2 relative z-10">
          <AlertCircle className="w-4 h-4" />
          {error}
        </div>
      )}

      <button
        type="submit"
        className="w-full relative z-10 group overflow-hidden bg-gradient-to-r from-purple-600 to-indigo-600 rounded-lg px-4 py-3 text-white font-medium shadow-lg hover:shadow-purple-500/25 transition-all active:scale-[0.98]"
      >
        <span className="relative z-10 flex items-center justify-center gap-2">
          <Sparkles className="w-5 h-5" />
          生成命盘解读
        </span>
        <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
      </button>
    </motion.form>
  );
}
