import BirthForm from '@/components/BirthForm';
import { Sparkles, Moon, Sun } from 'lucide-react';

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-6 relative">
      {/* Background Orbs */}
      <div className="fixed top-20 left-10 w-32 h-32 bg-purple-600 rounded-full mix-blend-multiply filter blur-[80px] opacity-70 animate-blob"></div>
      <div className="fixed top-40 right-10 w-32 h-32 bg-indigo-600 rounded-full mix-blend-multiply filter blur-[80px] opacity-70 animate-blob animation-delay-2000"></div>
      <div className="fixed -bottom-8 left-20 w-32 h-32 bg-blue-600 rounded-full mix-blend-multiply filter blur-[80px] opacity-70 animate-blob animation-delay-4000"></div>

      <div className="z-10 w-full max-w-md flex flex-col items-center mb-8">
        <div className="flex gap-4 mb-4 text-purple-300">
          <Sun className="w-6 h-6 animate-[spin_10s_linear_infinite]" />
          <Moon className="w-6 h-6 animate-pulse" />
          <Sparkles className="w-6 h-6 animate-bounce" />
        </div>
        <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-indigo-300 text-center mb-2">
          AstroLens
        </h1>
        <p className="text-slate-400 text-center text-sm px-4">
          通过精确天文定位与智能解读，展开属于你的命盘全貌。
        </p>
      </div>

      <BirthForm />
    </main>
  );
}
