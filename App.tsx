
import React, { useState, useEffect } from 'react';
import { UserState, HallwayPass, PassOptionConfig } from './types';
import StudentView from './components/StudentView';
import TeacherDashboard from './components/TeacherDashboard';
import { GraduationCap, User, ShieldCheck } from 'lucide-react';

const DEFAULT_OPTIONS: PassOptionConfig[] = [
  { id: '1', label: 'Bathroom', iconName: 'Baby', colorTheme: 'blue' },
  { id: '2', label: 'Water', iconName: 'Droplets', colorTheme: 'cyan' },
  { id: '3', label: 'Nurse', iconName: 'HeartPulse', colorTheme: 'rose' },
  { id: '4', label: 'Library', iconName: 'Book', colorTheme: 'emerald' },
];

const App: React.FC = () => {
  const [user, setUser] = useState<UserState>({ role: 'student', name: 'Student' });
  const [allPasses, setAllPasses] = useState<HallwayPass[]>(() => {
    const saved = localStorage.getItem('smartpass_data');
    return saved ? JSON.parse(saved) : [];
  });

  const [passOptions, setPassOptions] = useState<PassOptionConfig[]>(() => {
    const saved = localStorage.getItem('smartpass_options');
    return saved ? JSON.parse(saved) : DEFAULT_OPTIONS;
  });

  // Persist data
  useEffect(() => {
    localStorage.setItem('smartpass_data', JSON.stringify(allPasses));
  }, [allPasses]);

  useEffect(() => {
    localStorage.setItem('smartpass_options', JSON.stringify(passOptions));
  }, [passOptions]);

  const addPass = (pass: HallwayPass) => {
    setAllPasses(prev => [pass, ...prev]);
  };

  const updatePassStatus = (id: string, status: 'completed' | 'denied') => {
    setAllPasses(prev => prev.map(p => 
      p.id === id ? { ...p, status, endTime: status === 'completed' ? Date.now() : undefined } : p
    ));
  };

  const updatePassType = (id: string, type: string) => {
    setAllPasses(prev => prev.map(p => 
      p.id === id ? { ...p, type } : p
    ));
  };

  const updateOptions = (newOptions: PassOptionConfig[]) => {
    setPassOptions(newOptions);
  };

  const importData = (data: { passes: HallwayPass[], options: PassOptionConfig[] }) => {
    if (data.passes) setAllPasses(data.passes);
    if (data.options) setPassOptions(data.options);
    alert('Classroom data imported successfully!');
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      {/* Navigation Header */}
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex justify-between items-center sticky top-0 z-50 shadow-sm no-print">
        <div className="flex items-center gap-2">
          <div className="bg-indigo-600 p-2 rounded-lg">
            <GraduationCap className="text-white w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
            SmartPass
          </h1>
        </div>

        <div className="flex bg-slate-100 p-1 rounded-full items-center">
          <button
            onClick={() => setUser({ ...user, role: 'student' })}
            className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all ${
              user.role === 'student' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <User size={16} />
            Student View
          </button>
          <button
            onClick={() => setUser({ ...user, role: 'teacher' })}
            className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all ${
              user.role === 'teacher' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <ShieldCheck size={16} />
            Teacher Mode
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full p-4 md:p-8">
        {user.role === 'student' ? (
          <StudentView 
            user={user} 
            passes={allPasses} 
            onAddPass={addPass} 
            onUpdatePass={updatePassStatus} 
            passOptions={passOptions}
          />
        ) : (
          <TeacherDashboard 
            passes={allPasses} 
            onUpdatePass={updatePassStatus} 
            passOptions={passOptions}
            onUpdateOptions={updateOptions}
            onUpdatePassType={updatePassType}
            onImportData={importData}
          />
        )}
      </main>

      <footer className="py-6 text-center text-slate-400 text-xs border-t border-slate-100 no-print">
        &copy; {new Date().getFullYear()} SmartPass Hallway Management. Powered by Gemini.
      </footer>
    </div>
  );
};

export default App;
