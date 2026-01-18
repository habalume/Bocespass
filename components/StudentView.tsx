
import React, { useState, useEffect } from 'react';
import { UserState, HallwayPass, PassOptionConfig } from '../types';
import { Plus, X, Droplets, Baby, HeartPulse, Book, Pill, User, MoreHorizontal, MessageSquare, Clock, CheckCircle2, MapPin, Printer } from 'lucide-react';
import { getHallwayEncouragement } from '../services/geminiService';

const IconMap = {
  Baby: Baby,
  Droplets: Droplets,
  HeartPulse: HeartPulse,
  Book: Book,
  Pills: Pill,
  User: User,
  MoreHorizontal: MoreHorizontal,
  MessageSquare: MessageSquare,
};

const ColorMap = {
  blue: 'bg-blue-50 text-blue-600 border-blue-100',
  cyan: 'bg-cyan-50 text-cyan-600 border-cyan-100',
  rose: 'bg-rose-50 text-rose-600 border-rose-100',
  emerald: 'bg-emerald-50 text-emerald-600 border-emerald-100',
  orange: 'bg-orange-50 text-orange-600 border-orange-100',
  purple: 'bg-purple-50 text-purple-600 border-purple-100',
  slate: 'bg-slate-50 text-slate-600 border-slate-100',
};

interface StudentViewProps {
  user: UserState;
  passes: HallwayPass[];
  onAddPass: (pass: HallwayPass) => void;
  onUpdatePass: (id: string, status: 'completed') => void;
  passOptions: PassOptionConfig[];
}

const StudentView: React.FC<StudentViewProps> = ({ user, passes, onAddPass, onUpdatePass, passOptions }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [studentName, setStudentName] = useState('Alex Smith');
  const [isLoading, setIsLoading] = useState(false);

  const activePass = passes.find(p => p.status === 'active' && p.studentName === studentName);

  const handleRequest = async (typeLabel: string) => {
    setIsLoading(true);
    const aiMsg = await getHallwayEncouragement(typeLabel, studentName);
    
    const newPass: HallwayPass = {
      id: Math.random().toString(36).substr(2, 9),
      studentName,
      type: typeLabel,
      startTime: Date.now(),
      status: 'active',
      aiMessage: aiMsg
    };
    
    onAddPass(newPass);
    setIsModalOpen(false);
    setIsLoading(false);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="relative min-h-[60vh] flex flex-col items-center justify-center space-y-8">
      {/* Intro Section */}
      <div className="text-center max-w-lg no-print">
        <h2 className="text-3xl font-bold text-slate-800 mb-2">Welcome Back, {studentName}</h2>
        <p className="text-slate-500">Need a break? Use the floating pass button in the bottom corner to request a hallway pass.</p>
        
        <div className="mt-8">
           <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">My Profile</label>
           <input 
             type="text" 
             value={studentName}
             onChange={(e) => setStudentName(e.target.value)}
             className="bg-white border border-slate-200 rounded-xl px-4 py-3 w-full focus:ring-2 focus:ring-indigo-500 outline-none transition-all shadow-sm text-center font-medium"
             placeholder="Enter your name"
           />
        </div>
      </div>

      {/* Active Pass Card */}
      {activePass && (
        <>
          <div className="w-full max-w-md bg-white rounded-3xl shadow-xl overflow-hidden border border-indigo-100 animate-in fade-in slide-in-from-bottom-4 duration-500 no-print">
            <div className="bg-indigo-600 px-6 py-6 text-white relative overflow-hidden">
              <div className="absolute top-0 right-0 p-8 opacity-10">
                <MapPin size={120} />
              </div>
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-indigo-100 text-sm font-medium uppercase tracking-widest">Active Digital Pass</p>
                  <h3 className="text-2xl font-bold mt-1">{activePass.type} Break</h3>
                </div>
                <button 
                  onClick={handlePrint}
                  className="bg-white/20 hover:bg-white/30 backdrop-blur-sm p-2 rounded-xl transition-all"
                >
                  <Printer className="w-6 h-6" />
                </button>
              </div>
              <div className="mt-6 flex items-baseline gap-2">
                <span className="text-4xl font-mono font-bold tracking-tighter">
                  <Timer startTime={activePass.startTime} />
                </span>
                <span className="text-indigo-200 text-sm">minutes elapsed</span>
              </div>
            </div>
            
            <div className="p-6 space-y-4">
              {activePass.aiMessage && (
                <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 italic text-slate-600 text-sm">
                  " {activePass.aiMessage} "
                </div>
              )}
              
              <div className="flex items-center gap-3 text-slate-500 text-sm">
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                Currently out of class • Started {new Date(activePass.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </div>

              <button
                onClick={() => onUpdatePass(activePass.id, 'completed')}
                className="w-full bg-slate-900 hover:bg-black text-white py-4 rounded-2xl font-semibold flex items-center justify-center gap-2 transition-all shadow-lg active:scale-[0.98]"
              >
                <CheckCircle2 size={20} />
                I have returned to class
              </button>
            </div>
          </div>

          {/* PRINT ONLY VIEW */}
          <div className="print-only p-8 border-4 border-dashed border-slate-800 rounded-lg max-w-xs mx-auto text-center">
             <h1 className="text-2xl font-black uppercase mb-4">Official Hallway Pass</h1>
             <div className="text-4xl font-bold mb-2">{activePass.studentName}</div>
             <div className="text-xl border-y-2 border-black py-2 my-4 font-mono">{activePass.type}</div>
             <div className="text-sm">Issued: {new Date(activePass.startTime).toLocaleString()}</div>
             <div className="mt-8 text-[10px] font-bold opacity-50">SmartPass Digital ID: {activePass.id}</div>
          </div>
        </>
      )}

      {/* Floating Action Pop-up Modal */}
      <div className="fixed bottom-8 right-8 z-[100] no-print">
        {!isModalOpen ? (
          <button
            onClick={() => setIsModalOpen(true)}
            disabled={!!activePass}
            className={`group p-5 rounded-full shadow-2xl transition-all duration-300 transform hover:scale-110 active:scale-95 ${
              activePass 
                ? 'bg-slate-300 cursor-not-allowed opacity-50' 
                : 'bg-indigo-600 hover:bg-indigo-700'
            }`}
          >
            <Plus className={`text-white transition-transform duration-300 ${isModalOpen ? 'rotate-45' : ''}`} size={32} />
            {!activePass && (
               <span className="absolute right-full mr-4 top-1/2 -translate-y-1/2 px-3 py-1 bg-slate-800 text-white text-xs font-bold rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                New Hallway Pass
               </span>
            )}
          </button>
        ) : (
          <div className="bg-white rounded-[2rem] shadow-2xl border border-slate-100 w-[320px] p-6 animate-in slide-in-from-bottom-8 zoom-in duration-300">
            <div className="flex justify-between items-center mb-6">
              <h4 className="text-lg font-bold text-slate-800">Pass Request</h4>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 hover:bg-slate-100 rounded-full transition-colors"
              >
                <X size={20} className="text-slate-400" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 max-h-[400px] overflow-y-auto pr-1 custom-scrollbar">
              {passOptions.map((option) => {
                const Icon = IconMap[option.iconName] || MoreHorizontal;
                return (
                  <PassOption 
                    key={option.id}
                    icon={<Icon size={22} />} 
                    label={option.label} 
                    color={ColorMap[option.colorTheme] || ColorMap.slate} 
                    onClick={() => handleRequest(option.label)}
                    loading={isLoading}
                  />
                );
              })}
              
              {passOptions.length === 0 && (
                <div className="col-span-2 text-center py-8 text-slate-400 text-sm italic">
                  No quick options set by teacher.
                </div>
              )}
            </div>
            
            <p className="mt-4 text-[10px] text-center text-slate-400 uppercase tracking-widest font-semibold">
              Results go directly to the teacher
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

const PassOption: React.FC<{ 
  icon: React.ReactNode, 
  label: string, 
  color: string, 
  onClick: () => void,
  loading: boolean
}> = ({ icon, label, color, onClick, loading }) => (
  <button
    disabled={loading}
    onClick={onClick}
    className={`flex flex-col items-center justify-center p-4 rounded-2xl border transition-all hover:shadow-md active:scale-95 disabled:opacity-50 ${color}`}
  >
    <div className="mb-2">{icon}</div>
    <span className="text-xs font-bold truncate w-full text-center">{label}</span>
  </button>
);

const Timer: React.FC<{ startTime: number }> = ({ startTime }) => {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setElapsed(Math.floor((Date.now() - startTime) / 1000));
    }, 1000);
    return () => clearInterval(interval);
  }, [startTime]);

  const minutes = Math.floor(elapsed / 60);
  const seconds = elapsed % 60;
  return <span>{minutes}:{seconds.toString().padStart(2, '0')}</span>;
};

export default StudentView;
