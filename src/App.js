import React, { useState, useEffect, useRef } from 'react';
import { 
  Heart, 
  Sparkles, 
  Brain, 
  XCircle, 
  Trash2, 
  X, 
  Trophy, 
  Info,
  ChevronRight
} from 'lucide-react';

// --- Constants ---
const ACTIONS = ['jump', 'spin', 'lie', 'sit'];
const ACTION_NAMES = { 
  jump: 'Nhảy lên', 
  spin: 'Xoay vòng', 
  lie: 'Nằm xuống', 
  sit: 'Ngồi' 
};

const TARGET_ACTION = 'spin'; // Mục tiêu huấn luyện
const LEARNING_RATE = 0.25; 
const EPSILON_DECAY = 0.92; 
const MIN_EPSILON = 0.05;

const App = () => {
  // --- State ---
  const [qTable, setQTable] = useState({ jump: 0, spin: 0, lie: 0, sit: 0 });
  const [epsilon, setEpsilon] = useState(1.0);
  const [trainingCount, setTrainingCount] = useState(0);
  const [dogActionClass, setDogActionClass] = useState('idle');
  const [lastAction, setLastAction] = useState(null);
  const [waitingForFeedback, setWaitingForFeedback] = useState(false);
  const [showRewardAnim, setShowRewardAnim] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [logs, setLogs] = useState([]);
  
  const logsEndRef = useRef(null);

  // --- Effects ---
  useEffect(() => {
    if (isModalOpen && logsEndRef.current) {
      logsEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [logs, isModalOpen]);

  // --- Logic Functions ---
  const addLog = (message, type = 'info') => {
    setLogs(prev => [...prev, { id: Date.now(), text: message, type }]);
  };

  const handleCommand = () => {
    if (isProcessing || waitingForFeedback) return;
    setIsProcessing(true);

    let chosenAction;
    const isLearningPhase = trainingCount < 10;
    const isRandom = isLearningPhase || Math.random() < epsilon;

    if (isRandom) {
      // Exploration: Chọn ngẫu nhiên
      chosenAction = ACTIONS[Math.floor(Math.random() * ACTIONS.length)];
      if (isLearningPhase) {
        addLog(`Giai đoạn làm quen (${trainingCount}/10). Thử: ${ACTION_NAMES[chosenAction]}`, 'warning');
      } else {
        addLog(`Poodle đang tò mò (${(epsilon * 100).toFixed(0)}%). Thử: ${ACTION_NAMES[chosenAction]}`, 'warning');
      }
    } else {
      // Exploitation: Chọn hành động có điểm cao nhất
      let maxQ = -Infinity;
      let bestActions = [];
      for (const action of ACTIONS) {
        if (qTable[action] > maxQ) {
          maxQ = qTable[action];
          bestActions = [action];
        } else if (qTable[action] === maxQ) {
          bestActions.push(action);
        }
      }
      chosenAction = bestActions[Math.floor(Math.random() * bestActions.length)];
      addLog(`Poodle tự tin làm: ${ACTION_NAMES[chosenAction]}`, 'success');
    }

    setLastAction(chosenAction);
    setDogActionClass(chosenAction);

    // Giả lập thời gian thực hiện hành động
    setTimeout(() => {
      setWaitingForFeedback(true);
      setIsProcessing(false);
    }, 800);
  };

  const handleFeedback = (reward) => {
    if (!waitingForFeedback || !lastAction) return;

    const newCount = trainingCount + 1;
    setTrainingCount(newCount);

    // Thuật toán Q-Learning đơn giản (Update Rule)
    const currentQ = qTable[lastAction];
    const newQ = currentQ + LEARNING_RATE * (reward - currentQ);
    setQTable(prev => ({ ...prev, [lastAction]: newQ }));
    
    // Decay epsilon: Chó sẽ ít làm bừa hơn khi được dạy nhiều
    if (newCount >= 10) {
      setEpsilon(prev => Math.max(MIN_EPSILON, prev * EPSILON_DECAY));
    }

    if (reward > 0) {
      setShowRewardAnim(true);
      setTimeout(() => setShowRewardAnim(false), 1000);
      addLog(`Đúng rồi! "${ACTION_NAMES[lastAction]}" được thưởng tim.`, 'reward');
    } else {
      addLog(`Sai rồi. "${ACTION_NAMES[lastAction]}" không có thưởng.`, 'penalty');
    }

    if (newCount === 10) {
      setTimeout(() => addLog("💡 Poodle bắt đầu hiểu ý bạn rồi đấy!", "success"), 500);
    }

    setWaitingForFeedback(false);
    setTimeout(() => {
      setDogActionClass('idle');
      setLastAction(null);
    }, 400);
  };

  const handleReset = () => {
    setQTable({ jump: 0, spin: 0, lie: 0, sit: 0 });
    setEpsilon(1.0);
    setTrainingCount(0);
    setDogActionClass('idle');
    setLastAction(null);
    setWaitingForFeedback(false);
    setLogs([]);
    addLog('Đã xóa bộ nhớ. Bé Poodle lại ngây thơ như mới!', 'warning');
  };

  // --- Animation Classes Helper ---
  const getDogAnimationClass = () => {
    switch(dogActionClass) {
      case 'spin': return 'animate-[spin_0.8s_ease-in-out]';
      case 'jump': return 'animate-[bounce_0.6s_ease-in-out]';
      case 'sit': return 'translate-y-4 scale-y-90 transition-transform duration-300';
      case 'lie': return 'translate-y-8 scale-y-75 transition-transform duration-300';
      default: return 'animate-[pulse_3s_infinite_ease-in-out]';
    }
  };

  return (
    <div className="min-h-screen bg-[#FFF5F7] font-sans text-slate-800 p-4 md:p-8 flex items-center justify-center overflow-hidden selection:bg-pink-200">
      {/* Background Ornaments */}
      <div className="fixed top-[-10%] left-[-10%] w-[40%] h-[40%] bg-pink-200/20 blur-[100px] rounded-full" />
      <div className="fixed bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-blue-200/20 blur-[120px] rounded-full" />

      <div className="max-w-md w-full relative z-10">
        
        {/* Header */}
        <header className="flex items-center justify-between mb-6">
          <div className="flex flex-col">
            <h1 className="text-2xl font-black text-pink-500 flex items-center gap-2">
              <Sparkles className="fill-pink-400 text-pink-400" size={24} />
              COQUETTE POODLE
            </h1>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">AI Training Simulation</p>
          </div>
          
          <button 
            onClick={() => setIsModalOpen(true)}
            className="w-12 h-12 bg-white rounded-2xl shadow-sm border border-pink-100 flex items-center justify-center text-pink-400 hover:scale-110 active:scale-95 transition-all"
          >
            <Brain size={24} />
          </button>
        </header>

        {/* Dog Display Card */}
        <div className="relative aspect-[4/5] bg-white rounded-[3rem] shadow-xl shadow-pink-200/50 border-4 border-white overflow-hidden flex flex-col items-center justify-center transition-all duration-500">
          
          {/* Environment Decoration */}
          <div className="absolute inset-0 bg-gradient-to-b from-blue-50/40 via-transparent to-pink-50/60 pointer-events-none" />
          <div className="absolute bottom-[-15%] w-[120%] h-[30%] bg-green-50 rounded-[100%] border-t-2 border-green-100/50" />
          
          {/* Reward Heart Animation */}
          {showRewardAnim && (
            <div className="absolute top-1/4 animate-[ping_1s_ease-out_forwards] z-50">
              <Heart size={80} className="text-pink-400 fill-pink-400 drop-shadow-xl" />
            </div>
          )}

          {/* Action Prompt */}
          <div className={`absolute top-12 px-6 py-2 rounded-full font-bold text-sm transition-all duration-500 ${waitingForFeedback ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 -translate-y-4 scale-90'}`}>
             <div className="bg-white/80 backdrop-blur-md border border-pink-200 text-pink-500 px-4 py-2 rounded-2xl shadow-sm flex items-center gap-2">
               Khen bé ngay! <ChevronRight size={16} />
             </div>
          </div>

          {/* The Poodle SVG */}
          <div className={`relative w-64 h-64 flex items-end justify-center transition-all duration-300 ${getDogAnimationClass()}`}>
            <svg viewBox="0 0 200 200" className="w-full h-full drop-shadow-2xl overflow-visible">
              <g stroke="#FFB6C1" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">
                {/* Tail */}
                <circle cx="160" cy="130" r="16" fill="#FFD1DC" className="animate-[bounce_2s_infinite]" />
                
                {/* Feet */}
                <path d="M 120 140 L 120 175 C 120 185 135 185 135 175 L 135 140 Z" fill="#FFD1DC" />
                <path d="M 75 140 L 75 175 C 75 185 90 185 90 175 L 90 140 Z" fill="#FFD1DC" />
                
                {/* Body */}
                <ellipse cx="105" cy="120" rx="45" ry="35" fill="#FFD1DC" />
                
                {/* Ears */}
                <ellipse cx="50" cy="95" rx="20" ry="30" fill="#FFD1DC" className="animate-[pulse_1.5s_infinite]" /> 
                <ellipse cx="160" cy="95" rx="20" ry="30" fill="#FFD1DC" className="animate-[pulse_1.5s_infinite]" /> 
                
                {/* Head Complex */}
                <circle cx="105" cy="70" r="35" fill="#FFD1DC" /> 
                <circle cx="80" cy="50" r="20" fill="#FFD1DC" />
                <circle cx="130" cy="50" r="20" fill="#FFD1DC" />
                <circle cx="105" cy="40" r="25" fill="#FFD1DC" />

                {/* Eyes */}
                <g stroke="none">
                  <ellipse cx="80" cy="80" rx="8" ry="12" fill="#5C4033" />
                  <circle cx="80" cy="74" r="3.5" fill="white" />
                  <ellipse cx="130" cy="80" rx="8" ry="12" fill="#5C4033" />
                  <circle cx="130" cy="74" r="3.5" fill="white" />
                </g>

                {/* Snout */}
                <ellipse cx="105" cy="95" rx="16" ry="10" fill="#FFF0F5" stroke="none" />
                <ellipse cx="105" cy="92" rx="5" ry="3" fill="#8B5A2B" stroke="none" />
                <path d="M 101 98 Q 105 102 109 98" fill="none" stroke="#8B5A2B" strokeWidth="2" />

                {/* Coquette Bows */}
                <g stroke="#FF69B4" strokeWidth="1.5" fill="#FFB6C1">
                  <path d="M 50 60 L 38 52 L 42 68 Z" />
                  <path d="M 50 60 L 62 52 L 58 68 Z" />
                  <circle cx="50" cy="60" r="4" fill="#FF69B4" />
                  <path d="M 160 60 L 148 52 L 152 68 Z" />
                  <path d="M 160 60 L 172 52 L 168 68 Z" />
                  <circle cx="160" cy="60" r="4" fill="#FF69B4" />
                </g>

                {/* Pearl Necklace */}
                <g stroke="none">
                  <circle cx="88" cy="112" r="3.5" fill="white" />
                  <circle cx="96" cy="115" r="3.5" fill="white" />
                  <circle cx="105" cy="117" r="3.5" fill="#FF69B4" />
                  <circle cx="114" cy="115" r="3.5" fill="white" />
                  <circle cx="122" cy="112" r="3.5" fill="white" />
                </g>
              </g>
            </svg>
          </div>
        </div>

        {/* Controls */}
        <div className="mt-8 space-y-4">
          <button 
            onClick={handleCommand}
            disabled={waitingForFeedback || isProcessing}
            className="group relative w-full h-20 bg-white rounded-[2rem] shadow-lg shadow-pink-100 border-2 border-pink-100 flex items-center justify-center overflow-hidden transition-all active:scale-[0.97] disabled:opacity-50 disabled:grayscale disabled:active:scale-100"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-pink-400 to-rose-400 opacity-0 group-hover:opacity-100 transition-opacity" />
            <span className="relative z-10 text-xl font-black text-pink-500 group-hover:text-white flex items-center gap-3">
              "Xoay Vòng!"
              <Trophy size={20} className="group-hover:rotate-12 transition-transform" />
            </span>
          </button>

          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={() => handleFeedback(10)}
              disabled={!waitingForFeedback}
              className="h-24 bg-white rounded-3xl border-2 border-pink-200 flex flex-col items-center justify-center gap-1 transition-all active:scale-95 disabled:opacity-40 disabled:grayscale"
            >
              <Heart className={`text-pink-400 transition-transform ${waitingForFeedback ? 'animate-bounce fill-pink-200' : ''}`} size={28} />
              <span className="font-bold text-pink-500 text-sm">Thưởng Tim</span>
            </button>

            <button
              onClick={() => handleFeedback(-2)}
              disabled={!waitingForFeedback}
              className="h-24 bg-slate-50 rounded-3xl border-2 border-slate-200 flex flex-col items-center justify-center gap-1 transition-all active:scale-95 disabled:opacity-40"
            >
              <XCircle className="text-slate-400" size={28} />
              <span className="font-bold text-slate-500 text-sm">Bỏ Qua</span>
            </button>
          </div>
        </div>
      </div>

      {/* Logic Visualization Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-sm rounded-[3rem] shadow-2xl overflow-hidden flex flex-col max-h-[85vh] border-4 border-white animate-in zoom-in-95 duration-300">
            
            {/* Modal Header */}
            <div className="p-6 bg-pink-50 flex items-center justify-between border-b border-pink-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-pink-500 shadow-sm">
                  <Brain size={20} />
                </div>
                <h2 className="font-black text-slate-700 tracking-tight">BỘ NÃO POODLE</h2>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="w-8 h-8 flex items-center justify-center bg-white rounded-full text-slate-400 hover:text-slate-600 transition-colors">
                <X size={18} />
              </button>
            </div>

            {/* Modal Content */}
            <div className="flex-1 overflow-y-auto p-6 space-y-8 scrollbar-hide">
              
              {/* Learning Stats */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-pink-50/50 p-4 rounded-3xl border border-pink-100/50">
                  <p className="text-[10px] font-bold text-pink-400 uppercase mb-1">Kinh nghiệm</p>
                  <p className="text-2xl font-black text-pink-600">{trainingCount}</p>
                </div>
                <div className="bg-blue-50/50 p-4 rounded-3xl border border-blue-100/50">
                  <p className="text-[10px] font-bold text-blue-400 uppercase mb-1">Độ bối rối</p>
                  <p className="text-2xl font-black text-blue-600">{(epsilon * 100).toFixed(0)}%</p>
                </div>
              </div>

              {/* Q-Table Visualizer */}
              <div className="space-y-4">
                <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                  <Info size={14} /> Điểm ghi nhớ (Q-Values)
                </h3>
                <div className="space-y-3">
                  {ACTIONS.map(action => {
                    const qValue = qTable[action];
                    // Normalize for width (assume max is around 20 for visual)
                    const width = Math.max(5, Math.min(100, ((qValue + 2) / 15) * 100));
                    const isTarget = action === TARGET_ACTION;
                    
                    return (
                      <div key={action} className="space-y-1">
                        <div className="flex justify-between text-[11px] font-bold">
                          <span className={isTarget ? 'text-pink-500' : 'text-slate-500'}>
                            {ACTION_NAMES[action]} {isTarget && '🎯'}
                          </span>
                          <span className="text-slate-400">{qValue.toFixed(2)}</span>
                        </div>
                        <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden border border-white">
                          <div 
                            className={`h-full rounded-full transition-all duration-700 ${
                              isTarget ? 'bg-gradient-to-r from-pink-300 to-pink-500' : 'bg-slate-300'
                            }`}
                            style={{ width: `${width}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Training Logs */}
              <div className="space-y-3">
                <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">Nhật ký hành vi</h3>
                <div className="bg-slate-50 rounded-3xl p-4 min-h-[160px] max-h-[160px] overflow-y-auto space-y-2 border border-slate-100">
                  {logs.length === 0 ? (
                    <p className="text-slate-400 text-center italic text-xs py-10">Chưa có dữ liệu huấn luyện...</p>
                  ) : (
                    logs.map(log => (
                      <div key={log.id} className={`text-[11px] p-2.5 rounded-xl border-l-4 leading-relaxed ${
                        log.type === 'reward' ? 'bg-green-50 border-green-400 text-green-700' :
                        log.type === 'penalty' ? 'bg-slate-100 border-slate-300 text-slate-600' :
                        log.type === 'success' ? 'bg-pink-50 border-pink-400 text-pink-700' :
                        'bg-yellow-50 border-yellow-400 text-yellow-700'
                      }`}>
                        {log.text}
                      </div>
                    ))
                  )}
                  <div ref={logsEndRef} />
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-6 bg-slate-50 border-t border-slate-100">
              <button 
                onClick={handleReset}
                className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl font-bold text-red-400 hover:text-red-500 hover:bg-red-50 transition-all border-2 border-transparent hover:border-red-100"
              >
                <Trash2 size={18} /> Xóa Trí Nhớ
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Global CSS for custom animations */}
      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes spin {
          0% { transform: rotateY(0deg) translateY(0); }
          50% { transform: rotateY(180deg) translateY(-20px); }
          100% { transform: rotateY(360deg) translateY(0); }
        }
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
      `}} />
    </div>
  );
};

export default App;
