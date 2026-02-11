
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { GameState, Scenario, UserAnswer, Question, UserStats, GrammarPoint } from './types';
import { SCENARIOS, GRAMMAR_RULES, TEMPLATES, GRAMMAR_ARCHIVE } from './constants';
import { generateFeedback } from './geminiService';

const INITIAL_TIMER = 15.0;
const STATS_KEY = 'stapantimp_v1_stats';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>(GameState.MENU);
  const [currentScenario, setCurrentScenario] = useState<Scenario | null>(null);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [timer, setTimer] = useState(INITIAL_TIMER);
  const [isTimerActive, setIsTimerActive] = useState(false);
  const [userInput, setUserInput] = useState('');
  const [userAnswers, setUserAnswers] = useState<UserAnswer[]>([]);
  const [startTime, setStartTime] = useState<number>(0);
  const [totalTime, setTotalTime] = useState<number>(0);
  const [roast, setRoast] = useState<string>('');
  const [isDossierOpen, setIsDossierOpen] = useState(false);
  const [stats, setStats] = useState<UserStats>({
    bestTimes: {},
    mistakeFrequency: {},
    totalSessions: 0
  });
  
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const saved = localStorage.getItem(STATS_KEY);
    if (saved) {
      try {
        setStats(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to load stats");
      }
    }
  }, []);

  const basicIds = SCENARIOS.filter(s => s.level === 1).map(s => s.id);
  const isLevel2Unlocked = basicIds.every(id => stats.bestTimes[id] !== undefined);

  const formatErrorKey = (msg: string) => {
    const upper = msg.toUpperCase();
    if (upper.includes("PRESENT PERFECT")) return "PRESENT PERFECT";
    if (upper.includes("PAST CONTINUOUS")) return "PAST CONTINUOUS";
    if (upper.includes("PAST SIMPLE")) return "PAST SIMPLE";
    if (upper.includes("SINCE VS FOR")) return "SINCE VS FOR";
    if (upper.includes("DIDN'T")) return "DOUBLE PAST";
    if (upper.includes("FUTURE PERFECT")) return "FUTURE PERFECT";
    if (upper.includes("PAST PERFECT")) return "PAST PERFECT";
    return upper.replace("ERROR", "").replace("MISSING", "").trim();
  };

  const saveStats = (scenarioId: string, newTime: number, answers: UserAnswer[]) => {
    setStats(prev => {
      const updatedBestTimes = { ...prev.bestTimes };
      const currentBest = updatedBestTimes[scenarioId];
      if (currentBest === undefined || newTime < currentBest) {
        updatedBestTimes[scenarioId] = newTime;
      }

      const updatedMistakes = { ...prev.mistakeFrequency };
      answers.forEach(ans => {
        ans.errors.forEach(err => {
          const key = formatErrorKey(err.message);
          updatedMistakes[key] = (updatedMistakes[key] || 0) + 1;
        });
      });

      const newState = {
        bestTimes: updatedBestTimes,
        mistakeFrequency: updatedMistakes,
        totalSessions: prev.totalSessions + 1
      };

      localStorage.setItem(STATS_KEY, JSON.stringify(newState));
      return newState;
    });
  };

  const getRandomFromList = (list: string[]) => list[Math.floor(Math.random() * list.length)];
  const startTimer = () => setIsTimerActive(true);
  
  const resetGame = () => {
    setGameState(GameState.MENU);
    setCurrentScenario(null);
    setQuestionIndex(0);
    setUserAnswers([]);
    setRoast('');
    setTotalTime(0);
    setIsTimerActive(false);
  };

  const handleNextQuestion = useCallback((finalAnswer: string) => {
    if (!currentScenario) return;
    const currentQuestion = currentScenario.questions[questionIndex];
    const detectedErrors: { message: string, explanation: string }[] = [];
    
    GRAMMAR_RULES.forEach(rule => {
      if (rule.regex.test(finalAnswer)) {
        const categoryTemplates = TEMPLATES[rule.templateCategory] || TEMPLATES.general;
        detectedErrors.push({
          message: rule.message,
          explanation: getRandomFromList(categoryTemplates)
        });
      }
    });

    const newAnswer: UserAnswer = {
      questionId: currentQuestion.id,
      questionText: currentQuestion.text,
      answer: finalAnswer.trim() || "[Tăcere Suspectă]",
      errors: detectedErrors
    };

    const updatedAnswers = [...userAnswers, newAnswer];
    setUserAnswers(updatedAnswers);
    setUserInput('');
    setTimer(INITIAL_TIMER);
    setIsTimerActive(false);

    if (questionIndex < currentScenario.questions.length - 1) {
      setQuestionIndex(prev => prev + 1);
    } else {
      const endTime = Date.now();
      const realTimeSeconds = (endTime - startTime) / 1000;
      const penaltySeconds = updatedAnswers.reduce((acc, curr) => acc + (curr.errors.length * 10), 0);
      const finalTime = realTimeSeconds + penaltySeconds;
      setTotalTime(finalTime);
      finishGame(updatedAnswers, finalTime);
    }
  }, [currentScenario, questionIndex, userAnswers, startTime]);

  const finishGame = async (finalAnswers: UserAnswer[], finalTime: number) => {
    setGameState(GameState.LOADING_ROAST);
    if (currentScenario) {
      const feedback = await generateFeedback(currentScenario, finalAnswers);
      setRoast(feedback.roast || "Sincronizare completă. Fără feedback adițional.");
      
      const updatedWithAISuggestions = finalAnswers.map(ans => {
        const aiData = feedback.suggestions.find(s => s.questionId === ans.questionId);
        if (aiData) {
          const newErrors = [...ans.errors];
          if (aiData.errorDetected) {
            const alreadyLogged = newErrors.some(e => e.message === aiData.errorDetected);
            if (!alreadyLogged) {
              newErrors.push({ 
                message: aiData.errorDetected, 
                explanation: "Detectat de subrutina AI." 
              });
            }
          }
          return { ...ans, errors: newErrors, suggestions: aiData.options };
        }
        return ans;
      });
      
      setUserAnswers(updatedWithAISuggestions);
      saveStats(currentScenario.id, finalTime, updatedWithAISuggestions);
    }
    setGameState(GameState.RESULTS);
  };

  useEffect(() => {
    if (gameState === GameState.PLAYING && isTimerActive) {
      timerRef.current = setInterval(() => {
        setTimer(prev => {
          if (prev <= 0.1) {
            handleNextQuestion(userInput);
            return INITIAL_TIMER;
          }
          return prev - 0.1;
        });
      }, 100);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [gameState, isTimerActive, handleNextQuestion, userInput]);

  useEffect(() => {
    if (isTimerActive && inputRef.current) inputRef.current.focus();
  }, [isTimerActive]);

  const selectScenario = (scenario: Scenario) => {
    if (scenario.level === 2 && !isLevel2Unlocked) return;
    setCurrentScenario(scenario);
    setGameState(GameState.BRIEFING);
  };

  const startPlaying = () => {
    setQuestionIndex(0);
    setTimer(INITIAL_TIMER);
    setIsTimerActive(false);
    setUserAnswers([]);
    setUserInput('');
    setStartTime(Date.now());
    setGameState(GameState.PLAYING);
  };

  const getTopMistakes = () => {
    return Object.entries(stats.mistakeFrequency)
      .sort((a, b) => (b[1] as number) - (a[1] as number))
      .slice(0, 5);
  };

  const topMistakes = getTopMistakes();
  const maxMistakeCount = topMistakes.length > 0 ? (topMistakes[0][1] as number) : 1;

  if (gameState === GameState.MENU) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-start p-3 md:p-6 bg-[#121212] relative overflow-y-auto">
        <div className="w-full max-w-5xl">
          
          <header className="text-center mt-6 mb-8">
            <h1 className="text-4xl md:text-7xl font-black neon-text tracking-tighter uppercase mb-2">Stăpânul Timpului</h1>
            <p className="text-white/60 font-bold text-[10px] md:text-xs uppercase tracking-[0.5em]">Temporal Synchronization Hub v2.1</p>
          </header>

          <section className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-8">
            {[
              { label: "Sesiuni", val: stats.totalSessions },
              { label: "Level 2", val: isLevel2Unlocked ? 'ON' : 'OFF', color: isLevel2Unlocked ? 'text-green-500' : 'text-red-500' },
              { label: "Erori", val: Object.values(stats.mistakeFrequency).reduce((a,b) => (a as number)+(b as number), 0) },
              { label: "Status", val: "OK", color: "text-green-500" }
            ].map((stat, i) => (
              <div key={i} className="bg-black border border-white/10 p-3 text-center">
                <span className="block text-[8px] opacity-40 uppercase font-black mb-1">{stat.label}</span>
                <span className={`text-lg font-black ${stat.color || 'text-white'}`}>{stat.val}</span>
              </div>
            ))}
          </section>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-12">
            
            <div className="lg:col-span-8 space-y-8">
              <div>
                <h2 className="text-xs font-black text-green-500 uppercase tracking-widest mb-3 border-b border-green-900 pb-1">Misiuni de Bază</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {SCENARIOS.filter(s => s.level === 1).map(s => (
                    <button key={s.id} onClick={() => selectScenario(s)} className="group p-4 bg-black border-2 border-green-500/20 hover:border-green-500 transition-all text-left relative overflow-hidden">
                      <div className="flex justify-between items-center mb-1">
                        <h3 className="text-sm font-black text-white group-hover:text-green-400 uppercase truncate">{s.title}</h3>
                        {stats.bestTimes[s.id] && <span className="text-[8px] font-mono text-green-500">{stats.bestTimes[s.id].toFixed(1)}s</span>}
                      </div>
                      <p className="text-[9px] text-green-700 uppercase font-bold">{s.npcName}</p>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h2 className={`text-xs font-black uppercase tracking-widest mb-3 border-b pb-1 ${isLevel2Unlocked ? 'text-red-500 border-red-900' : 'text-gray-700 border-gray-900'}`}>Deep Web (Nivel 2)</h2>
                <div className={`grid grid-cols-1 sm:grid-cols-2 gap-3 ${!isLevel2Unlocked ? 'opacity-30 pointer-events-none' : ''}`}>
                  {SCENARIOS.filter(s => s.level === 2).map(s => (
                    <button key={s.id} onClick={() => selectScenario(s)} className="group p-4 bg-black border-2 border-red-500/20 hover:border-red-500 transition-all text-left">
                      <div className="flex justify-between items-center mb-1">
                        <h3 className="text-sm font-black text-white group-hover:text-red-500 uppercase truncate">{s.title}</h3>
                        {stats.bestTimes[s.id] && <span className="text-[8px] font-mono text-red-500">{stats.bestTimes[s.id].toFixed(1)}s</span>}
                      </div>
                      <p className="text-[9px] text-red-900 uppercase font-bold">{s.npcName}</p>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="lg:col-span-4 space-y-4">
              <h2 className="text-xs font-black text-white/30 uppercase tracking-widest mb-1">Consolă Control</h2>
              <button onClick={() => setGameState(GameState.ARCHIVE)} className="w-full p-4 bg-black border-2 border-yellow-500/30 hover:border-yellow-500 transition-all flex items-center space-x-3 group text-left">
                <span className="text-2xl">📜</span>
                <div>
                  <span className="block text-xs font-black text-white group-hover:text-yellow-500 uppercase">Arhiva Temporală</span>
                  <span className="text-[8px] text-yellow-600 uppercase font-bold">Protocoale Gramaticale</span>
                </div>
              </button>

              <button onClick={() => setIsDossierOpen(true)} className="w-full p-4 bg-black border-2 border-green-500/30 hover:border-green-500 transition-all flex items-center space-x-3 group text-left">
                <span className="text-2xl">📁</span>
                <div>
                  <span className="block text-xs font-black text-white group-hover:text-green-500 uppercase">Dosar Personal</span>
                  <span className="text-[8px] text-green-600 uppercase font-bold">Analiză Performanță</span>
                </div>
              </button>
            </div>
          </div>
        </div>

        {isDossierOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/95 backdrop-blur-md">
            <div className="max-w-3xl w-full border-2 border-green-500 bg-black p-5 md:p-8 relative max-h-[90vh] overflow-y-auto">
              <button onClick={() => setIsDossierOpen(false)} className="absolute top-4 right-4 text-red-500 font-bold hover:text-white transition-colors text-xs">[ INCHIDE ]</button>
              <h2 className="text-xl md:text-3xl font-black text-white uppercase tracking-tighter mb-8 border-b border-green-900 pb-2">Diagnostic Agent</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <h3 className="text-[10px] font-black text-red-500 uppercase mb-4 tracking-widest">⚠️ Erori Critice</h3>
                  <div className="space-y-4">
                    {topMistakes.length > 0 ? topMistakes.map(([mistake, count], idx) => (
                      <div key={idx}>
                        <div className="flex justify-between text-[10px] mb-1 uppercase font-black text-white/70">
                          <span>{mistake}</span>
                          <span className="text-red-500">{count} ERR</span>
                        </div>
                        <div className="h-1 bg-gray-900"><div className="h-full bg-red-500" style={{ width: `${((count as number) / (maxMistakeCount as number)) * 100}%` }} /></div>
                      </div>
                    )) : <p className="text-xs italic text-green-700 uppercase">Fără anomalii detectate.</p>}
                  </div>
                </div>
                <div className="space-y-6">
                  <div className="bg-green-500/10 p-4 border border-green-500">
                    <span className="block text-[8px] text-green-500 uppercase font-black mb-2">Sumar Executiv</span>
                    <div className="flex justify-between items-end">
                      <div><span className="block text-[10px] uppercase font-black text-white">Sesiuni</span><span className="text-2xl font-black text-white">{stats.totalSessions}</span></div>
                      <div><span className="block text-[10px] uppercase font-black text-white">Misiuni</span><span className="text-2xl font-black text-white">{Object.keys(stats.bestTimes).length}</span></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (gameState === GameState.ARCHIVE) {
    return (
      <div className="min-h-screen flex flex-col p-4 md:p-8 bg-[#020202] overflow-y-auto">
        <div className="max-w-5xl mx-auto w-full mb-20">
          <div className="flex justify-between items-center mb-10 border-b-4 border-yellow-500 pb-3">
            <h1 className="text-2xl md:text-4xl font-black text-white uppercase tracking-tighter">Arhiva Temporală</h1>
            <button onClick={() => setGameState(GameState.MENU)} className="text-[10px] font-black bg-yellow-500 text-black px-4 py-2 hover:bg-white transition-all uppercase tracking-widest">[ INAPOI ]</button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {GRAMMAR_ARCHIVE.map((item, idx) => (
              <div key={idx} className="p-5 border border-yellow-500/30 bg-black hover:border-yellow-500 transition-all">
                <h2 className="text-lg font-black text-white mb-3 uppercase tracking-tighter">{item.title}</h2>
                <code className="text-[10px] bg-yellow-950/40 p-2 block border border-yellow-900 text-white font-mono mb-4">{item.syntax}</code>
                <p className="text-[9px] text-white/50 italic mb-4">"{item.useCase}"</p>
                <p className="text-[8px] text-red-400 font-bold uppercase">EROARE FRECVENTĂ: {item.commonError}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (gameState === GameState.BRIEFING && currentScenario) {
    const isLvl2 = currentScenario.level === 2;
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-[#020202]">
        <div className={`max-w-2xl w-full p-6 md:p-10 bg-black relative border-2 ${isLvl2 ? 'border-red-500 shadow-[0_0_20px_rgba(255,0,0,0.2)]' : 'border-green-500 shadow-[0_0_20px_rgba(0,255,65,0.2)]'}`}>
          <div className={`absolute -top-3 left-6 px-3 py-0.5 font-black text-[10px] uppercase tracking-widest ${isLvl2 ? 'bg-red-600 text-white' : 'bg-green-500 text-black'}`}>BRIEFING</div>
          <h2 className={`text-3xl md:text-5xl font-black mb-6 uppercase tracking-tighter leading-none ${isLvl2 ? 'text-red-500' : 'neon-text'}`}>{currentScenario.title}</h2>
          <p className={`text-lg md:text-xl leading-relaxed font-bold border-l-4 pl-5 italic mb-10 ${isLvl2 ? 'border-red-900 text-white/90' : 'border-green-900 text-white/90'}`}>{currentScenario.story}</p>
          <button onClick={startPlaying} className={`w-full py-5 font-black text-xl transition-all uppercase tracking-widest ${isLvl2 ? 'bg-red-600 text-white hover:bg-red-500' : 'bg-green-500 text-black hover:bg-green-400'}`}>Sincronizează</button>
        </div>
      </div>
    );
  }

  if (gameState === GameState.PLAYING && currentScenario) {
    const q = currentScenario.questions[questionIndex];
    const isLvl2 = currentScenario.level === 2;
    return (
      <div className="min-h-screen flex flex-col p-4 md:p-8 relative bg-[#020202]">
        <div className="fixed top-0 left-0 w-full h-2 bg-gray-900 z-50 overflow-hidden">
          <div className={`h-full transition-all duration-100 ${timer < 4.0 ? 'bg-red-600' : isLvl2 ? 'bg-red-500' : 'bg-green-500'}`} style={{ width: isTimerActive ? `${((timer as number) / (INITIAL_TIMER as number)) * 100}%` : '100%' }} />
        </div>
        <div className="flex-1 flex flex-col max-w-4xl mx-auto w-full pt-8">
          <div className="mb-6 opacity-40 flex justify-between font-black text-[9px] uppercase text-white">
            <span>&lt;MISSION: {currentScenario.id}&gt;</span>
            <span>&lt;SEC: {questionIndex + 1}/{currentScenario.questions.length}&gt;</span>
          </div>
          <div className="mb-8 p-6 bg-black border-l-4 border-white/20">
            <div className={`text-[10px] md:text-xs mb-3 font-black uppercase tracking-widest ${isLvl2 ? 'text-red-500' : 'text-green-500'}`}>[{currentScenario.npcName}] interoghează:</div>
            <div className={`text-xl md:text-4xl font-black leading-tight mb-6 ${isTimerActive ? (isLvl2 ? 'neon-red-text' : 'neon-text') : 'text-white'}`}>"{q.text}"</div>
            {isTimerActive && <div className="p-3 bg-yellow-900/10 border border-yellow-600/30 rounded text-[10px] md:text-xs text-yellow-500 font-bold italic">Hint: "{q.hint}"</div>}
          </div>
          <div className="mt-auto mb-10 space-y-4">
            {!isTimerActive ? (
              <button onClick={startTimer} className={`w-full py-8 border-2 bg-black text-xl md:text-2xl font-black transition-all tracking-widest uppercase ${isLvl2 ? 'border-red-500 text-red-500 hover:bg-red-950/20' : 'border-yellow-500 text-yellow-500 hover:bg-green-950/20'}`}>[ DESCHIDE COMUNICAREA ]</button>
            ) : (
              <div className="w-full">
                <div className={`flex items-center text-xl md:text-4xl border-b-2 pb-3 ${isLvl2 ? 'border-red-500' : 'border-green-500'}`}>
                  <span className={`mr-4 font-black animate-ping ${isLvl2 ? 'text-red-500' : 'text-green-500'}`}>_</span>
                  <input ref={inputRef} type="text" value={userInput} onChange={(e) => setUserInput(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') handleNextQuestion(userInput); }} className="bg-transparent flex-1 placeholder-gray-900 text-white font-black" placeholder="Tastează acum..." autoFocus />
                </div>
                <div className="mt-4 flex justify-between items-center text-[10px] font-black text-white/30 uppercase">
                  <span>Sincronizare Activă</span>
                  <span className={`text-xl ${timer < 4 ? 'text-red-500 animate-pulse' : 'text-white'}`}>{timer.toFixed(1)}s</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (gameState === GameState.LOADING_ROAST || gameState === GameState.RESULTS) {
    const finalAnswersWithErrors = userAnswers.filter(a => a.errors.length > 0 || (a.suggestions && a.suggestions.length > 0));
    return (
      <div className="min-h-screen flex flex-col p-4 md:p-8 max-w-5xl mx-auto w-full bg-[#020202] pb-24">
        <h1 className="text-3xl md:text-6xl font-black neon-text mb-10 text-center uppercase tracking-tighter">Analiză Terminal</h1>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-12">
          <div className="border border-green-500/30 p-6 bg-black">
            <h2 className="text-[10px] font-black mb-3 border-b border-green-500/20 pb-1 tracking-widest uppercase opacity-50">Sincronizare</h2>
            <div className="time-display font-black text-white mb-2">{totalTime.toFixed(2)}s</div>
            <div className="text-[10px] font-black text-red-500 uppercase">Erori Detecate: {finalAnswersWithErrors.length}</div>
          </div>
          
          <div className="border border-red-500/30 p-6 bg-black flex flex-col justify-center">
            <h2 className="text-[10px] font-black mb-3 border-b border-red-500/20 pb-1 text-red-500/50 tracking-widest uppercase">Verdict AI</h2>
            <div className="text-base md:text-lg text-red-400 font-black italic leading-tight uppercase">
              {gameState === GameState.LOADING_ROAST ? "Accesare log-uri..." : roast}
            </div>
          </div>
        </div>

        <div className="space-y-6 mb-12">
          {finalAnswersWithErrors.map((ans, i) => (
            <div key={i} className="p-5 bg-black border-l-4 border-red-600 shadow-xl">
              <div className="text-[9px] font-black opacity-30 mb-2 uppercase tracking-widest text-white">LOG: {ans.questionText}</div>
              <div className="mb-4"><span className="text-[10px] font-black uppercase text-red-500 block mb-1">INPUT:</span><span className="text-lg md:text-xl text-white font-black italic">"{ans.answer}"</span></div>
              <div className="space-y-2 mb-6">
                {ans.errors.map((err, ei) => (
                  <div key={ei} className="text-[9px] p-2 bg-red-950/20 border border-red-900 text-red-100 font-bold uppercase tracking-tight">
                    <span className="text-red-500">ERROR:</span> {err.message}
                  </div>
                ))}
              </div>
              {ans.suggestions && (
                <div className="mt-4 pt-4 border-t border-white/5">
                  <span className="text-[8px] font-black uppercase text-green-500 block mb-2">Alternative Corecte:</span>
                  <div className="flex flex-wrap gap-2">
                    {ans.suggestions.map((sug, si) => <div key={si} className="p-2 bg-green-950/20 border border-green-500 text-[9px] text-green-100 font-mono">{sug}</div>)}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        <button onClick={resetGame} className="w-full md:w-auto mx-auto block px-12 py-4 border-2 border-green-500 bg-black text-lg font-black hover:bg-green-500 hover:text-black transition-all uppercase tracking-widest">REBOOT & MENU</button>
      </div>
    );
  }

  return null;
};

export default App;
