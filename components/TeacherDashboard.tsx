
import React, { useState, useEffect, useRef } from 'react';
import { HallwayPass, PassOptionConfig } from '../types';
import { Users, Clock, History, AlertCircle, TrendingUp, Settings, Plus, Trash2, Save, XCircle, Baby, Droplets, HeartPulse, Book, Pill, User, MoreHorizontal, MessageSquare, Edit3, Check, X, Download, Upload, Monitor } from 'lucide-react';
import { getTeacherSummary } from '../services/geminiService';

const IconList: PassOptionConfig['iconName'][] = ['Baby', 'Droplets', 'HeartPulse', 'Book', 'Pills', 'User', 'MessageSquare', 'MoreHorizontal'];
const ThemeList: PassOptionConfig['colorTheme'][] = ['blue', 'cyan', 'rose', 'emerald', 'orange', 'purple', 'slate'];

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

interface TeacherDashboardProps {
  passes: HallwayPass[];
  onUpdatePass: (id: string, status: 'completed' | 'denied') => void;
  passOptions: PassOptionConfig[];
  onUpdateOptions: (options: PassOptionConfig[]) => void;
  onUpdatePassType: (id: string, type: string) => void;
  onImportData: (data: { passes: HallwayPass[], options: PassOptionConfig[] }) => void;
}

const TeacherDashboard: React.FC<TeacherDashboardProps> = ({ passes, onUpdatePass, passOptions, onUpdateOptions, onUpdatePassType, onImportData }) => {
  const [aiInsight, setAiInsight] = useState('Generating classroom insights...');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [editingPassId, setEditingPassId] = useState<string | null>(null);
  const [newOption, setNewOption] = useState<Partial<PassOptionConfig>>({
    label: '',
    iconName: 'MoreHorizontal',
    colorTheme: 'slate'
  });
  const fileInputRef = useRef<HTMLInputElement>(null);

  const activePasses = passes.filter(p => p.status === 'active');
  const pastPasses = passes.filter(p => p.status !== 'active');

  useEffect(() => {
    const fetchInsight = async () => {
      if (passes.length > 0) {
        const summary = await getTeacherSummary(passes);
        setAiInsight(summary);
      } else {
        setAiInsight("No pass activity recorded yet today.");
      }
    };
    fetchInsight();
  }, [passes.length]);

  const handleAddOption = () => {
    if (!newOption.label) return;
    const option: PassOptionConfig = {
      id: Math.random().toString(36).substr(2, 9),
      label: newOption.label,
      iconName: newOption.iconName as any,
      colorTheme: newOption.colorTheme as any,
    };
    onUpdateOptions([...passOptions, option]);
    setNewOption({ label: '', iconName: 'MoreHorizontal', colorTheme: 'slate' });
  };

  const handleRemoveOption = (id: string) => {
    onUpdateOptions(passOptions.filter(o => o.id !== id));
  };

  const exportData = () => {
    const data = { passes, options: passOptions };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `SmartPass_Classroom_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target?.result as string);
        onImportData(data);
      } catch (err) {
        alert('Invalid classroom data file.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <MetricCard 
          icon={<Users className="text-indigo-600" />} 
          title="Active in Hallway" 
          value={activePasses.length.toString()}
          trend="Real-time"
          color="indigo"
        />
        <MetricCard 
          icon={<Clock className="text-orange-600" />} 
          title="Avg. Break Time" 
          value="4.2m"
          trend="Normal"
          color="orange"
        />
        <MetricCard 
          icon={<Settings className="text-slate-600" />} 
          title="Custom Options" 
          value={passOptions.length.toString()}
          trend="Config"
          color="slate"
        />
      </div>

      {/* Settings Toggle Bar */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-slate-800">Teacher Dashboard</h2>
        <div className="flex gap-2">
          <button 
            onClick={() => setIsSettingsOpen(!isSettingsOpen)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all ${
              isSettingsOpen ? 'bg-indigo-600 text-white' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Settings size={18} />
            {isSettingsOpen ? 'Close Settings' : 'Manage App'}
          </button>
        </div>
      </div>

      {/* Settings Panel */}
      {isSettingsOpen && (
        <div className="space-y-8">
          <div className="bg-white p-8 rounded-[2.5rem] border border-indigo-100 shadow-xl animate-in slide-in-from-top-4 duration-300">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
              <div className="space-y-6">
                <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                  <Plus size={20} className="text-indigo-600" />
                  Add Quick Option
                </h3>
                <div className="space-y-4 bg-slate-50 p-6 rounded-3xl">
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Option Label</label>
                    <input 
                      type="text" 
                      value={newOption.label}
                      onChange={(e) => setNewOption({ ...newOption, label: e.target.value })}
                      className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500 transition-all font-medium"
                      placeholder="e.g. Visit Nurse"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Select Icon</label>
                    <div className="flex flex-wrap gap-2">
                      {IconList.map(icon => {
                        const Icon = IconMap[icon];
                        return (
                          <button
                            key={icon}
                            onClick={() => setNewOption({ ...newOption, iconName: icon })}
                            className={`p-3 rounded-xl border transition-all ${
                              newOption.iconName === icon ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white border-slate-200 text-slate-500 hover:border-indigo-300'
                            }`}
                          >
                            <Icon size={20} />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Theme Color</label>
                    <div className="flex flex-wrap gap-2">
                      {ThemeList.map(theme => (
                        <button
                          key={theme}
                          onClick={() => setNewOption({ ...newOption, colorTheme: theme })}
                          className={`w-10 h-10 rounded-full border-4 transition-all ${
                            newOption.colorTheme === theme ? 'border-indigo-400' : 'border-transparent'
                          } ${
                            theme === 'blue' ? 'bg-blue-400' :
                            theme === 'cyan' ? 'bg-cyan-400' :
                            theme === 'rose' ? 'bg-rose-400' :
                            theme === 'emerald' ? 'bg-emerald-400' :
                            theme === 'orange' ? 'bg-orange-400' :
                            theme === 'purple' ? 'bg-purple-400' : 'bg-slate-400'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  <button 
                    onClick={handleAddOption}
                    className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-bold shadow-lg shadow-indigo-200 hover:bg-indigo-700 active:scale-95 transition-all"
                  >
                    Create New Option
                  </button>
                </div>
              </div>

              <div className="space-y-6">
                <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                  <Monitor size={20} className="text-slate-400" />
                  Local Classroom Management
                </h3>
                <div className="bg-slate-50 p-6 rounded-3xl space-y-4">
                  <p className="text-sm text-slate-600 leading-relaxed">
                    This app stores all data in your browser's local memory. To share with students in your classroom:
                  </p>
                  <ol className="text-xs text-slate-500 space-y-2 list-decimal ml-4">
                    <li>Run this on your teacher PC (Windows).</li>
                    <li>Download your data daily to keep a record.</li>
                    <li>To share, click "Install" in your address bar to run as a desktop app.</li>
                  </ol>
                  <div className="grid grid-cols-2 gap-3 pt-2">
                    <button 
                      onClick={exportData}
                      className="flex items-center justify-center gap-2 bg-white border border-slate-200 p-3 rounded-xl text-sm font-bold hover:bg-slate-100 transition-all text-slate-700"
                    >
                      <Download size={16} /> Export Logs
                    </button>
                    <button 
                      onClick={handleImportClick}
                      className="flex items-center justify-center gap-2 bg-white border border-slate-200 p-3 rounded-xl text-sm font-bold hover:bg-slate-100 transition-all text-slate-700"
                    >
                      <Upload size={16} /> Import Data
                    </button>
                    <input 
                      type="file" 
                      ref={fileInputRef} 
                      onChange={handleFileChange} 
                      className="hidden" 
                      accept=".json"
                    />
                  </div>
                </div>

                <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2 mt-8">
                  <Settings size={20} className="text-slate-400" />
                  Current Active Options
                </h3>
                <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                  {passOptions.map(option => {
                    const Icon = IconMap[option.iconName];
                    return (
                      <div key={option.id} className="flex justify-between items-center bg-white border border-slate-100 p-4 rounded-2xl group hover:shadow-md transition-all">
                        <div className="flex items-center gap-4">
                          <div className={`p-2 rounded-xl ${
                            option.colorTheme === 'blue' ? 'bg-blue-50 text-blue-600' :
                            option.colorTheme === 'cyan' ? 'bg-cyan-50 text-cyan-600' :
                            option.colorTheme === 'rose' ? 'bg-rose-50 text-rose-600' :
                            option.colorTheme === 'emerald' ? 'bg-emerald-50 text-emerald-600' :
                            option.colorTheme === 'orange' ? 'bg-orange-50 text-orange-600' :
                            option.colorTheme === 'purple' ? 'bg-purple-50 text-purple-600' : 'bg-slate-50 text-slate-600'
                          }`}>
                            <Icon size={20} />
                          </div>
                          <span className="font-bold text-slate-700">{option.label}</span>
                        </div>
                        <button 
                          onClick={() => handleRemoveOption(option.id)}
                          className="p-2 text-slate-300 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-all opacity-0 group-hover:opacity-100"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* AI Insights Bar */}
      {!isSettingsOpen && (
        <div className="bg-gradient-to-r from-indigo-50 to-purple-50 p-6 rounded-3xl border border-indigo-100 flex items-center gap-4 no-print">
          <div className="bg-white p-3 rounded-2xl shadow-sm">
            <TrendingUp className="text-indigo-600 w-6 h-6" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-indigo-900 uppercase tracking-wider">AI Classroom Insight</h4>
            <p className="text-indigo-800/80 font-medium">{aiInsight}</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Active Passes List */}
        <div className="lg:col-span-2 space-y-4 no-print">
          <div className="flex justify-between items-center mb-2 px-2">
            <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              Current Hallway Activity
              <span className="bg-slate-200 text-slate-600 px-2 py-0.5 rounded-md text-xs">{activePasses.length}</span>
            </h3>
          </div>
          
          {activePasses.length > 0 ? (
            <div className="space-y-3">
              {activePasses.map(pass => (
                <div key={pass.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex justify-between items-center group hover:border-indigo-200 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center font-bold text-slate-600">
                      {pass.studentName.charAt(0)}
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-800">{pass.studentName}</h4>
                      <div className="flex items-center gap-2">
                        {editingPassId === pass.id ? (
                          <div className="flex items-center gap-1 animate-in fade-in zoom-in duration-200">
                             <select 
                               value={pass.type}
                               onChange={(e) => {
                                 onUpdatePassType(pass.id, e.target.value);
                                 setEditingPassId(null);
                               }}
                               className="text-sm border border-indigo-200 rounded-lg px-2 py-0.5 bg-indigo-50 text-indigo-700 font-bold focus:ring-2 focus:ring-indigo-500 outline-none"
                               autoFocus
                             >
                               {passOptions.map(opt => (
                                 <option key={opt.id} value={opt.label}>{opt.label}</option>
                               ))}
                               {!passOptions.find(o => o.label === pass.type) && (
                                 <option value={pass.type}>{pass.type}</option>
                               )}
                             </select>
                             <button 
                               onClick={() => setEditingPassId(null)}
                               className="p-1 hover:bg-slate-100 rounded-full text-slate-400"
                             >
                               <X size={14} />
                             </button>
                          </div>
                        ) : (
                          <p 
                            className="text-slate-500 text-sm flex items-center gap-1.5 group/edit cursor-pointer hover:text-indigo-600 transition-colors"
                            onClick={() => setEditingPassId(pass.id)}
                            title="Edit Pass Type"
                          >
                            <span className="font-semibold text-slate-600">{pass.type}</span> Pass 
                            <Edit3 size={12} className="opacity-0 group-hover/edit:opacity-100 transition-opacity" />
                            • Started {new Date(pass.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={() => onUpdatePass(pass.id, 'denied')}
                      className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all"
                      title="Recall Student"
                    >
                      <XCircle size={22} />
                    </button>
                    <button 
                      onClick={() => onUpdatePass(pass.id, 'completed')}
                      className="bg-indigo-50 text-indigo-600 hover:bg-indigo-100 px-4 py-2 rounded-xl text-sm font-bold transition-all"
                    >
                      Confirm Return
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white border-2 border-dashed border-slate-200 rounded-3xl p-12 text-center">
              <div className="bg-slate-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                 <History className="text-slate-300" size={32} />
              </div>
              <h4 className="text-slate-400 font-medium">No one is currently out in the hallway.</h4>
            </div>
          )}
        </div>

        {/* Recent History Sidebar */}
        <div className="space-y-4 no-print">
          <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2 px-2">
            Recent Logs
            <History size={18} className="text-slate-400" />
          </h3>
          <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm">
            {pastPasses.length > 0 ? (
              <div className="divide-y divide-slate-100">
                {pastPasses.slice(0, 8).map(pass => (
                  <div key={pass.id} className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className={`w-2 h-2 rounded-full ${pass.status === 'completed' ? 'bg-green-500' : 'bg-red-500'}`}></div>
                      <div>
                        <p className="text-sm font-bold text-slate-800">{pass.studentName}</p>
                        <p className="text-[10px] text-slate-400 uppercase font-bold">{pass.type}</p>
                      </div>
                    </div>
                    <p className="text-xs text-slate-400">
                      {pass.endTime ? `${Math.floor((pass.endTime - pass.startTime) / 60000)}m ago` : 'N/A'}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center text-slate-400 text-sm italic">
                Logs will appear here.
              </div>
            )}
            <div className="bg-slate-50 p-4 border-t border-slate-100 text-center">
               <button className="text-indigo-600 text-xs font-bold uppercase tracking-widest hover:text-indigo-700">View Full History</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const MetricCard: React.FC<{ icon: React.ReactNode, title: string, value: string, trend: string, color: string }> = ({ icon, title, value, trend, color }) => (
  <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-slate-200">
    <div className="flex justify-between items-start mb-4">
      <div className="p-3 bg-slate-50 rounded-2xl">{icon}</div>
      <span className={`text-xs font-bold px-2 py-1 rounded-lg ${
        color === 'indigo' ? 'bg-indigo-50 text-indigo-600' : 
        color === 'orange' ? 'bg-orange-50 text-orange-600' : 
        color === 'rose' ? 'bg-rose-50 text-rose-600' : 'bg-slate-100 text-slate-600'
      }`}>
        {trend}
      </span>
    </div>
    <p className="text-slate-500 text-sm font-medium">{title}</p>
    <p className="text-3xl font-bold text-slate-800 mt-1">{value}</p>
  </div>
);

export default TeacherDashboard;
