
// import React, { useState, useEffect, useRef, useCallback } from 'react';
// import { GameState, Scenario, UserAnswer, Question, UserStats, GrammarPoint } from './types';
// import { SCENARIOS, GRAMMAR_RULES, TEMPLATES, GRAMMAR_ARCHIVE } from './constants';
// import { generateFeedback } from './geminiService';

// const INITIAL_TIMER = 15.0;
// const STATS_KEY = 'stapantimp_v1_stats';

// const App: React.FC = () => {
//   const [gameState, setGameState] = useState<GameState>(GameState.MENU);
//   const [currentScenario, setCurrentScenario] = useState<Scenario | null>(null);
//   const [questionIndex, setQuestionIndex] = useState(0);
//   const [timer, setTimer] = useState(INITIAL_TIMER);
//   const [isTimerActive, setIsTimerActive] = useState(false);
//   const [userInput, setUserInput] = useState('');
//   const [userAnswers, setUserAnswers] = useState<UserAnswer[]>([]);
//   const [startTime, setStartTime] = useState<number>(0);
//   const [totalTime, setTotalTime] = useState<number>(0);
//   const [roast, setRoast] = useState<string>('');
//   const [isDossierOpen, setIsDossierOpen] = useState(false);
//   const [stats, setStats] = useState<UserStats>({
//     bestTimes: {},
//     mistakeFrequency: {},
//     totalSessions: 0
//   });
  
//   const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
//   const inputRef = useRef<HTMLInputElement>(null);

//   useEffect(() => {
//     const saved = localStorage.getItem(STATS_KEY);
//     if (saved) {
//       try {
//         setStats(JSON.parse(saved));
//       } catch (e) {
//         console.error("Failed to load stats");
//       }
//     }
//   }, []);

//   const basicIds = SCENARIOS.filter(s => s.level === 1).map(s => s.id);
//   const isLevel2Unlocked = basicIds.every(id => stats.bestTimes[id] !== undefined);

//   const formatErrorKey = (msg: string) => {
//     const upper = msg.toUpperCase();
//     if (upper.includes("PRESENT PERFECT")) return "PRESENT PERFECT";
//     if (upper.includes("PAST CONTINUOUS")) return "PAST CONTINUOUS";
//     if (upper.includes("PAST SIMPLE")) return "PAST SIMPLE";
//     if (upper.includes("SINCE VS FOR")) return "SINCE VS FOR";
//     if (upper.includes("DIDN'T")) return "DOUBLE PAST";
//     if (upper.includes("FUTURE PERFECT")) return "FUTURE PERFECT";
//     if (upper.includes("PAST PERFECT")) return "PAST PERFECT";
//     return upper.replace("ERROR", "").replace("MISSING", "").trim();
//   };

//   const saveStats = (scenarioId: string, newTime: number, answers: UserAnswer[]) => {
//     setStats(prev => {
//       const updatedBestTimes = { ...prev.bestTimes };
//       const currentBest = updatedBestTimes[scenarioId];
//       if (currentBest === undefined || newTime < currentBest) {
//         updatedBestTimes[scenarioId] = newTime;
//       }

//       const updatedMistakes = { ...prev.mistakeFrequency };
//       answers.forEach(ans => {
//         ans.errors.forEach(err => {
//           const key = formatErrorKey(err.message);
//           updatedMistakes[key] = (updatedMistakes[key] || 0) + 1;
//         });
//       });

//       const newState = {
//         bestTimes: updatedBestTimes,
//         mistakeFrequency: updatedMistakes,
//         totalSessions: prev.totalSessions + 1
//       };

//       localStorage.setItem(STATS_KEY, JSON.stringify(newState));
//       return newState;
//     });
//   };

//   const getRandomFromList = (list: string[]) => list[Math.floor(Math.random() * list.length)];
//   const startTimer = () => setIsTimerActive(true);
  
//   const resetGame = () => {
//     setGameState(GameState.MENU);
//     setCurrentScenario(null);
//     setQuestionIndex(0);
//     setUserAnswers([]);
//     setRoast('');
//     setTotalTime(0);
//     setIsTimerActive(false);
//   };

//   const handleNextQuestion = useCallback((finalAnswer: string) => {
//     if (!currentScenario) return;
//     const currentQuestion = currentScenario.questions[questionIndex];
//     const detectedErrors: { message: string, explanation: string }[] = [];
    
//     GRAMMAR_RULES.forEach(rule => {
//       if (rule.regex.test(finalAnswer)) {
//         const categoryTemplates = TEMPLATES[rule.templateCategory] || TEMPLATES.general;
//         detectedErrors.push({
//           message: rule.message,
//           explanation: getRandomFromList(categoryTemplates)
//         });
//       }
//     });

//     const newAnswer: UserAnswer = {
//       questionId: currentQuestion.id,
//       questionText: currentQuestion.text,
//       answer: finalAnswer.trim() || "[Tăcere Suspectă]",
//       errors: detectedErrors
//     };

//     const updatedAnswers = [...userAnswers, newAnswer];
//     setUserAnswers(updatedAnswers);
//     setUserInput('');
//     setTimer(INITIAL_TIMER);
//     setIsTimerActive(false);

//     if (questionIndex < currentScenario.questions.length - 1) {
//       setQuestionIndex(prev => prev + 1);
//     } else {
//       const endTime = Date.now();
//       const realTimeSeconds = (endTime - startTime) / 1000;
//       const penaltySeconds = updatedAnswers.reduce((acc, curr) => acc + (curr.errors.length * 10), 0);
//       const finalTime = realTimeSeconds + penaltySeconds;
//       setTotalTime(finalTime);
//       finishGame(updatedAnswers, finalTime);
//     }
//   }, [currentScenario, questionIndex, userAnswers, startTime]);

//   const finishGame = async (finalAnswers: UserAnswer[], finalTime: number) => {
//     setGameState(GameState.LOADING_ROAST);
//     if (currentScenario) {
//       const feedback = await generateFeedback(currentScenario, finalAnswers);
//       setRoast(feedback.roast || "Sincronizare completă. Fără feedback adițional.");
      
//       const updatedWithAISuggestions = finalAnswers.map(ans => {
//         const aiData = feedback.suggestions.find(s => s.questionId === ans.questionId);
//         if (aiData) {
//           const newErrors = [...ans.errors];
//           if (aiData.errorDetected) {
//             const alreadyLogged = newErrors.some(e => e.message === aiData.errorDetected);
//             if (!alreadyLogged) {
//               newErrors.push({ 
//                 message: aiData.errorDetected, 
//                 explanation: "Detectat de subrutina AI." 
//               });
//             }
//           }
//           return { ...ans, errors: newErrors, suggestions: aiData.options };
//         }
//         return ans;
//       });
      
//       setUserAnswers(updatedWithAISuggestions);
//       saveStats(currentScenario.id, finalTime, updatedWithAISuggestions);
//     }
//     setGameState(GameState.RESULTS);
//   };

//   useEffect(() => {
//     if (gameState === GameState.PLAYING && isTimerActive) {
//       timerRef.current = setInterval(() => {
//         setTimer(prev => {
//           if (prev <= 0.1) {
//             handleNextQuestion(userInput);
//             return INITIAL_TIMER;
//           }
//           return prev - 0.1;
//         });
//       }, 100);
//     } else {
//       if (timerRef.current) clearInterval(timerRef.current);
//     }
//     return () => { if (timerRef.current) clearInterval(timerRef.current); };
//   }, [gameState, isTimerActive, handleNextQuestion, userInput]);

//   useEffect(() => {
//     if (isTimerActive && inputRef.current) inputRef.current.focus();
//   }, [isTimerActive]);

//   const selectScenario = (scenario: Scenario) => {
//     if (scenario.level === 2 && !isLevel2Unlocked) return;
//     setCurrentScenario(scenario);
//     setGameState(GameState.BRIEFING);
//   };

//   const startPlaying = () => {
//     setQuestionIndex(0);
//     setTimer(INITIAL_TIMER);
//     setIsTimerActive(false);
//     setUserAnswers([]);
//     setUserInput('');
//     setStartTime(Date.now());
//     setGameState(GameState.PLAYING);
//   };

//   const getTopMistakes = () => {
//     return Object.entries(stats.mistakeFrequency)
//       .sort((a, b) => (b[1] as number) - (a[1] as number))
//       .slice(0, 5);
//   };

//   const topMistakes = getTopMistakes();
//   const maxMistakeCount = topMistakes.length > 0 ? (topMistakes[0][1] as number) : 1;

  
//   //     <div className="min-h-screen flex flex-col items-center justify-start p-3 md:p-6 bg-[#121212] relative overflow-y-auto">
//   //       <div className="w-full max-w-5xl">
          
//   //         <header className="text-center mt-6 mb-8">
//   //           <h1 className="text-4xl md:text-7xl font-black neon-text tracking-tighter uppercase mb-2">Stăpânul Timpului</h1>
//   //           <p className="text-white/60 font-bold text-[10px] md:text-xs uppercase tracking-[0.5em]">Temporal Synchronization Hub v2.1</p>
//   //         </header>

//   //         <section className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-8">
//   //           {[
//   //             { label: "Sesiuni", val: stats.totalSessions },
//   //             { label: "Level 2", val: isLevel2Unlocked ? 'ON' : 'OFF', color: isLevel2Unlocked ? 'text-green-500' : 'text-red-500' },
//   //             { label: "Erori", val: Object.values(stats.mistakeFrequency).reduce((a,b) => (a as number)+(b as number), 0) },
//   //             { label: "Status", val: "OK", color: "text-green-500" }
//   //           ].map((stat, i) => (
//   //             <div key={i} className="bg-black border border-white/10 p-3 text-center">
//   //               <span className="block text-[8px] opacity-40 uppercase font-black mb-1">{stat.label}</span>
//   //               <span className={`text-lg font-black ${stat.color || 'text-white'}`}>{stat.val}</span>
//   //             </div>
//   //           ))}
//   //         </section>

//   //         <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-12">
            
//   //           <div className="lg:col-span-8 space-y-8">
//   //             <div>
//   //               <h2 className="text-xs font-black text-green-500 uppercase tracking-widest mb-3 border-b border-green-900 pb-1">Misiuni de Bază</h2>
//   //               <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
//   //                 {SCENARIOS.filter(s => s.level === 1).map(s => (
//   //                   <button key={s.id} onClick={() => selectScenario(s)} className="group p-4 bg-black border-2 border-green-500/20 hover:border-green-500 transition-all text-left relative overflow-hidden">
//   //                     <div className="flex justify-between items-center mb-1">
//   //                       <h3 className="text-sm font-black text-white group-hover:text-green-400 uppercase truncate">{s.title}</h3>
//   //                       {stats.bestTimes[s.id] && <span className="text-[8px] font-mono text-green-500">{stats.bestTimes[s.id].toFixed(1)}s</span>}
//   //                     </div>
//   //                     <p className="text-[9px] text-green-700 uppercase font-bold">{s.npcName}</p>
//   //                   </button>
//   //                 ))}
//   //               </div>
//   //             </div>

//   //             <div>
//   //               <h2 className={`text-xs font-black uppercase tracking-widest mb-3 border-b pb-1 ${isLevel2Unlocked ? 'text-red-500 border-red-900' : 'text-gray-700 border-gray-900'}`}>Deep Web (Nivel 2)</h2>
//   //               <div className={`grid grid-cols-1 sm:grid-cols-2 gap-3 ${!isLevel2Unlocked ? 'opacity-30 pointer-events-none' : ''}`}>
//   //                 {SCENARIOS.filter(s => s.level === 2).map(s => (
//   //                   <button key={s.id} onClick={() => selectScenario(s)} className="group p-4 bg-black border-2 border-red-500/20 hover:border-red-500 transition-all text-left">
//   //                     <div className="flex justify-between items-center mb-1">
//   //                       <h3 className="text-sm font-black text-white group-hover:text-red-500 uppercase truncate">{s.title}</h3>
//   //                       {stats.bestTimes[s.id] && <span className="text-[8px] font-mono text-red-500">{stats.bestTimes[s.id].toFixed(1)}s</span>}
//   //                     </div>
//   //                     <p className="text-[9px] text-red-900 uppercase font-bold">{s.npcName}</p>
//   //                   </button>
//   //                 ))}
//   //               </div>
//   //             </div>
//   //           </div>

//   //           <div className="lg:col-span-4 space-y-4">
//   //             <h2 className="text-xs font-black text-white/30 uppercase tracking-widest mb-1">Consolă Control</h2>
//   //             <button onClick={() => setGameState(GameState.ARCHIVE)} className="w-full p-4 bg-black border-2 border-yellow-500/30 hover:border-yellow-500 transition-all flex items-center space-x-3 group text-left">
//   //               <span className="text-2xl">📜</span>
//   //               <div>
//   //                 <span className="block text-xs font-black text-white group-hover:text-yellow-500 uppercase">Arhiva Temporală</span>
//   //                 <span className="text-[8px] text-yellow-600 uppercase font-bold">Protocoale Gramaticale</span>
//   //               </div>
//   //             </button>

//   //             <button onClick={() => setIsDossierOpen(true)} className="w-full p-4 bg-black border-2 border-green-500/30 hover:border-green-500 transition-all flex items-center space-x-3 group text-left">
//   //               <span className="text-2xl">📁</span>
//   //               <div>
//   //                 <span className="block text-xs font-black text-white group-hover:text-green-500 uppercase">Dosar Personal</span>
//   //                 <span className="text-[8px] text-green-600 uppercase font-bold">Analiză Performanță</span>
//   //               </div>
//   //             </button>
//   //           </div>
//   //         </div>
//   //       </div>

//   //       {isDossierOpen && (
//   //         <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/95 backdrop-blur-md">
//   //           <div className="max-w-3xl w-full border-2 border-green-500 bg-black p-5 md:p-8 relative max-h-[90vh] overflow-y-auto">
//   //             <button onClick={() => setIsDossierOpen(false)} className="absolute top-4 right-4 text-red-500 font-bold hover:text-white transition-colors text-xs">[ INCHIDE ]</button>
//   //             <h2 className="text-xl md:text-3xl font-black text-white uppercase tracking-tighter mb-8 border-b border-green-900 pb-2">Diagnostic Agent</h2>
//   //             <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
//   //               <div>
//   //                 <h3 className="text-[10px] font-black text-red-500 uppercase mb-4 tracking-widest">⚠️ Erori Critice</h3>
//   //                 <div className="space-y-4">
//   //                   {topMistakes.length > 0 ? topMistakes.map(([mistake, count], idx) => (
//   //                     <div key={idx}>
//   //                       <div className="flex justify-between text-[10px] mb-1 uppercase font-black text-white/70">
//   //                         <span>{mistake}</span>
//   //                         <span className="text-red-500">{count} ERR</span>
//   //                       </div>
//   //                       <div className="h-1 bg-gray-900"><div className="h-full bg-red-500" style={{ width: `${((count as number) / (maxMistakeCount as number)) * 100}%` }} /></div>
//   //                     </div>
//   //                   )) : <p className="text-xs italic text-green-700 uppercase">Fără anomalii detectate.</p>}
//   //                 </div>
//   //               </div>
//   //               <div className="space-y-6">
//   //                 <div className="bg-green-500/10 p-4 border border-green-500">
//   //                   <span className="block text-[8px] text-green-500 uppercase font-black mb-2">Sumar Executiv</span>
//   //                   <div className="flex justify-between items-end">
//   //                     <div><span className="block text-[10px] uppercase font-black text-white">Sesiuni</span><span className="text-2xl font-black text-white">{stats.totalSessions}</span></div>
//   //                     <div><span className="block text-[10px] uppercase font-black text-white">Misiuni</span><span className="text-2xl font-black text-white">{Object.keys(stats.bestTimes).length}</span></div>
//   //                   </div>
//   //                 </div>
//   //               </div>
//   //             </div>
//   //           </div>
//   //         </div>
//   //       )}
//   //     </div>
//   //   );
//   // }

//   // if (gameState === GameState.ARCHIVE) {
//   //   return (
//   //     <div className="min-h-screen flex flex-col p-4 md:p-8 bg-[#020202] overflow-y-auto">
//   //       <div className="max-w-5xl mx-auto w-full mb-20">
//   //         <div className="flex justify-between items-center mb-10 border-b-4 border-yellow-500 pb-3">
//   //           <h1 className="text-2xl md:text-4xl font-black text-white uppercase tracking-tighter">Arhiva Temporală</h1>
//   //           <button onClick={() => setGameState(GameState.MENU)} className="text-[10px] font-black bg-yellow-500 text-black px-4 py-2 hover:bg-white transition-all uppercase tracking-widest">[ INAPOI ]</button>
//   //         </div>
//   //         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
//   //           {GRAMMAR_ARCHIVE.map((item, idx) => (
//   //             <div key={idx} className="p-5 border border-yellow-500/30 bg-black hover:border-yellow-500 transition-all">
//   //               <h2 className="text-lg font-black text-white mb-3 uppercase tracking-tighter">{item.title}</h2>
//   //               <code className="text-[10px] bg-yellow-950/40 p-2 block border border-yellow-900 text-white font-mono mb-4">{item.syntax}</code>
//   //               <p className="text-[9px] text-white/50 italic mb-4">"{item.useCase}"</p>
//   //               <p className="text-[8px] text-red-400 font-bold uppercase">EROARE FRECVENTĂ: {item.commonError}</p>
//   //             </div>
//   //           ))}
//   //         </div>
//   //       </div>
//   //     </div>
//   //   );
//   // }

//   // if (gameState === GameState.BRIEFING && currentScenario) {
//   //   const isLvl2 = currentScenario.level === 2;
//   //   return (
//   //     <div className="min-h-screen flex items-center justify-center p-4 bg-[#020202]">
//   //       <div className={`max-w-2xl w-full p-6 md:p-10 bg-black relative border-2 ${isLvl2 ? 'border-red-500 shadow-[0_0_20px_rgba(255,0,0,0.2)]' : 'border-green-500 shadow-[0_0_20px_rgba(0,255,65,0.2)]'}`}>
//   //         <div className={`absolute -top-3 left-6 px-3 py-0.5 font-black text-[10px] uppercase tracking-widest ${isLvl2 ? 'bg-red-600 text-white' : 'bg-green-500 text-black'}`}>BRIEFING</div>
//   //         <h2 className={`text-3xl md:text-5xl font-black mb-6 uppercase tracking-tighter leading-none ${isLvl2 ? 'text-red-500' : 'neon-text'}`}>{currentScenario.title}</h2>
//   //         <p className={`text-lg md:text-xl leading-relaxed font-bold border-l-4 pl-5 italic mb-10 ${isLvl2 ? 'border-red-900 text-white/90' : 'border-green-900 text-white/90'}`}>{currentScenario.story}</p>
//   //         <button onClick={startPlaying} className={`w-full py-5 font-black text-xl transition-all uppercase tracking-widest ${isLvl2 ? 'bg-red-600 text-white hover:bg-red-500' : 'bg-green-500 text-black hover:bg-green-400'}`}>Sincronizează</button>
//   //       </div>
//   //     </div>
//   //   );
//   // }

//   // if (gameState === GameState.PLAYING && currentScenario) {
//   //   const q = currentScenario.questions[questionIndex];
//   //   const isLvl2 = currentScenario.level === 2;
//   //   return (
//   //     <div className="min-h-screen flex flex-col p-4 md:p-8 relative bg-[#020202]">
//   //       <div className="fixed top-0 left-0 w-full h-2 bg-gray-900 z-50 overflow-hidden">
//   //         <div className={`h-full transition-all duration-100 ${timer < 4.0 ? 'bg-red-600' : isLvl2 ? 'bg-red-500' : 'bg-green-500'}`} style={{ width: isTimerActive ? `${((timer as number) / (INITIAL_TIMER as number)) * 100}%` : '100%' }} />
//   //       </div>
//   //       <div className="flex-1 flex flex-col max-w-4xl mx-auto w-full pt-8">
//   //         <div className="mb-6 opacity-40 flex justify-between font-black text-[9px] uppercase text-white">
//   //           <span>&lt;MISSION: {currentScenario.id}&gt;</span>
//   //           <span>&lt;SEC: {questionIndex + 1}/{currentScenario.questions.length}&gt;</span>
//   //         </div>
//   //         <div className="mb-8 p-6 bg-black border-l-4 border-white/20">
//   //           <div className={`text-[10px] md:text-xs mb-3 font-black uppercase tracking-widest ${isLvl2 ? 'text-red-500' : 'text-green-500'}`}>[{currentScenario.npcName}] interoghează:</div>
//   //           <div className={`text-xl md:text-4xl font-black leading-tight mb-6 ${isTimerActive ? (isLvl2 ? 'neon-red-text' : 'neon-text') : 'text-white'}`}>"{q.text}"</div>
//   //           {isTimerActive && <div className="p-3 bg-yellow-900/10 border border-yellow-600/30 rounded text-[10px] md:text-xs text-yellow-500 font-bold italic">Hint: "{q.hint}"</div>}
//   //         </div>
//   //         <div className="mt-auto mb-10 space-y-4">
//   //           {!isTimerActive ? (
//   //             <button onClick={startTimer} className={`w-full py-8 border-2 bg-black text-xl md:text-2xl font-black transition-all tracking-widest uppercase ${isLvl2 ? 'border-red-500 text-red-500 hover:bg-red-950/20' : 'border-yellow-500 text-yellow-500 hover:bg-green-950/20'}`}>[ DESCHIDE COMUNICAREA ]</button>
//   //           ) : (
//   //             <div className="w-full">
//   //               <div className={`flex items-center text-xl md:text-4xl border-b-2 pb-3 ${isLvl2 ? 'border-red-500' : 'border-green-500'}`}>
//   //                 <span className={`mr-4 font-black animate-ping ${isLvl2 ? 'text-red-500' : 'text-green-500'}`}>_</span>
//   //                 <input ref={inputRef} type="text" value={userInput} onChange={(e) => setUserInput(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') handleNextQuestion(userInput); }} className="bg-transparent flex-1 placeholder-gray-900 text-white font-black" placeholder="Tastează acum..." autoFocus />
//   //               </div>
//   //               <div className="mt-4 flex justify-between items-center text-[10px] font-black text-white/30 uppercase">
//   //                 <span>Sincronizare Activă</span>
//   //                 <span className={`text-xl ${timer < 4 ? 'text-red-500 animate-pulse' : 'text-white'}`}>{timer.toFixed(1)}s</span>
//   //               </div>
//   //             </div>
//   //           )}
//   //         </div>
//   //       </div>
//   //     </div>
//   //   );
//   // }

//   // if (gameState === GameState.LOADING_ROAST || gameState === GameState.RESULTS) {
//   //   const finalAnswersWithErrors = userAnswers.filter(a => a.errors.length > 0 || (a.suggestions && a.suggestions.length > 0));
//   //   return (
//   //     <div className="min-h-screen flex flex-col p-4 md:p-8 max-w-5xl mx-auto w-full bg-[#020202] pb-24">
//   //       <h1 className="text-3xl md:text-6xl font-black neon-text mb-10 text-center uppercase tracking-tighter">Analiză Terminal</h1>
        
//   //       <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-12">
//   //         <div className="border border-green-500/30 p-6 bg-black">
//   //           <h2 className="text-[10px] font-black mb-3 border-b border-green-500/20 pb-1 tracking-widest uppercase opacity-50">Sincronizare</h2>
//   //           <div className="time-display font-black text-white mb-2">{totalTime.toFixed(2)}s</div>
//   //           <div className="text-[10px] font-black text-red-500 uppercase">Erori Detecate: {finalAnswersWithErrors.length}</div>
//   //         </div>
          
//   //         <div className="border border-red-500/30 p-6 bg-black flex flex-col justify-center">
//   //           <h2 className="text-[10px] font-black mb-3 border-b border-red-500/20 pb-1 text-red-500/50 tracking-widest uppercase">Verdict AI</h2>
//   //           <div className="text-base md:text-lg text-red-400 font-black italic leading-tight uppercase">
//   //             {gameState === GameState.LOADING_ROAST ? "Accesare log-uri..." : roast}
//   //           </div>
//   //         </div>
//   //       </div>

//   //       <div className="space-y-6 mb-12">
//   //         {finalAnswersWithErrors.map((ans, i) => (
//   //           <div key={i} className="p-5 bg-black border-l-4 border-red-600 shadow-xl">
//   //             <div className="text-[9px] font-black opacity-30 mb-2 uppercase tracking-widest text-white">LOG: {ans.questionText}</div>
//   //             <div className="mb-4"><span className="text-[10px] font-black uppercase text-red-500 block mb-1">INPUT:</span><span className="text-lg md:text-xl text-white font-black italic">"{ans.answer}"</span></div>
//   //             <div className="space-y-2 mb-6">
//   //               {ans.errors.map((err, ei) => (
//   //                 <div key={ei} className="text-[9px] p-2 bg-red-950/20 border border-red-900 text-red-100 font-bold uppercase tracking-tight">
//   //                   <span className="text-red-500">ERROR:</span> {err.message}
//   //                 </div>
//   //               ))}
//   //             </div>
//   //             {ans.suggestions && (
//   //               <div className="mt-4 pt-4 border-t border-white/5">
//   //                 <span className="text-[8px] font-black uppercase text-green-500 block mb-2">Alternative Corecte:</span>
//   //                 <div className="flex flex-wrap gap-2">
//   //                   {ans.suggestions.map((sug, si) => <div key={si} className="p-2 bg-green-950/20 border border-green-500 text-[9px] text-green-100 font-mono">{sug}</div>)}
//   //                 </div>
//   //               </div>
//   //             )}
//   //           </div>
//   //         ))}
//   //       </div>

//   //       <button onClick={resetGame} className="w-full md:w-auto mx-auto block px-12 py-4 border-2 border-green-500 bg-black text-lg font-black hover:bg-green-500 hover:text-black transition-all uppercase tracking-widest">REBOOT & MENU</button>
//   //     </div>
//   //   );
//   // }

//   // return null;

//  // Stil comun pentru efectul Liquid Glass
//   const glassPanelClass = "bg-[#1A1A1A]/60 backdrop-blur-xl border border-white/10 rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.5)] relative overflow-hidden transition-all duration-300";
//   const neonGlowClass = "shadow-[0_0_15px_rgba(34,197,94,0.3)]";
//   const redGlowClass = "shadow-[0_0_15px_rgba(239,68,68,0.3)]";

//   if (gameState === GameState.MENU) {
//     return (
//       <div className="min-h-screen flex flex-col items-center justify-start p-4 md:p-8 bg-gradient-to-br from-[#0a0a0a] to-[#1a1c20] text-gray-100 relative overflow-y-auto selection:bg-green-500/30">
//         {/* Decorativ: Blobs de fundal pentru a evidenția sticla */}
//         <div className="fixed top-[-10%] left-[-10%] w-[40%] h-[40%] bg-green-500/10 rounded-full blur-[100px] pointer-events-none" />
//         <div className="fixed bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-500/10 rounded-full blur-[100px] pointer-events-none" />

//         <div className="w-full max-w-6xl z-10">
          
//           <header className="text-center mt-4 mb-10">
//             <h1 className="text-5xl md:text-8xl font-black text-transparent bg-clip-text bg-gradient-to-r from-green-400 via-emerald-200 to-green-400 tracking-tighter uppercase mb-2 drop-shadow-sm">
//               Stăpânul Timpului
//             </h1>
//             <div className="inline-block px-4 py-1 rounded-full bg-white/5 border border-white/10 backdrop-blur-md">
//               <p className="text-green-300/80 font-bold text-xs md:text-sm uppercase tracking-[0.3em]">
//                 Temporal Synchronization Hub v2.1
//               </p>
//             </div>
//           </header>

//           {/* Stats Bar - Liquid Style */}
//           <section className={`grid grid-cols-2 md:grid-cols-4 gap-4 mb-10 ${glassPanelClass} p-4`}>
//             {[
//               { label: "Sesiuni Totale", val: stats.totalSessions },
//               { label: "Deep Web (Lvl 2)", val: isLevel2Unlocked ? 'UNLOCKED' : 'LOCKED', color: isLevel2Unlocked ? 'text-green-400' : 'text-red-400' },
//               { label: "Erori Cumulate", val: Object.values(stats.mistakeFrequency).reduce((a,b) => (a as number)+(b as number), 0) },
//               { label: "System Status", val: "OPTIMAL", color: "text-green-400" }
//             ].map((stat, i) => (
//               <div key={i} className="flex flex-col items-center justify-center p-2">
//                 <span className="text-[10px] md:text-xs text-white/40 uppercase font-bold tracking-wider mb-1">{stat.label}</span>
//                 <span className={`text-xl md:text-2xl font-black ${stat.color || 'text-white'} drop-shadow-md`}>{stat.val}</span>
//               </div>
//             ))}
//           </section>

//           <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-12">
            
//             <div className="lg:col-span-8 space-y-8">
//               {/* Level 1 Cards */}
//               <div>
//                 <div className="flex items-center space-x-2 mb-4">
//                   <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse"/>
//                   <h2 className="text-sm md:text-base font-bold text-green-400 uppercase tracking-widest">Misiuni de Bază</h2>
//                 </div>
                
//                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
//                   {SCENARIOS.filter(s => s.level === 1).map(s => (
//                     <button key={s.id} onClick={() => selectScenario(s)} 
//                       className={`${glassPanelClass} hover:bg-green-500/10 hover:border-green-500/50 hover:-translate-y-1 p-5 text-left group`}>
//                       <div className="flex justify-between items-start mb-2">
//                         <h3 className="text-lg font-black text-white group-hover:text-green-300 transition-colors uppercase leading-tight">{s.title}</h3>
//                         {stats.bestTimes[s.id] && (
//                           <span className="bg-green-500/20 text-green-300 px-2 py-0.5 rounded text-xs font-mono border border-green-500/30">
//                             {stats.bestTimes[s.id].toFixed(1)}s
//                           </span>
//                         )}
//                       </div>
//                       <p className="text-xs text-white/50 uppercase font-bold group-hover:text-white/70">Agent: {s.npcName}</p>
//                       {/* Glossy shine effect */}
//                       <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-bl from-white/10 to-transparent rounded-bl-full pointer-events-none" />
//                     </button>
//                   ))}
//                 </div>
//               </div>

//               {/* Level 2 Cards */}
//               <div>
//                 <div className="flex items-center space-x-2 mb-4 border-b border-white/5 pb-2">
//                   <div className={`h-2 w-2 rounded-full ${isLevel2Unlocked ? 'bg-red-500 animate-pulse' : 'bg-gray-700'}`}/>
//                   <h2 className={`text-sm md:text-base font-bold uppercase tracking-widest ${isLevel2Unlocked ? 'text-red-400' : 'text-gray-500'}`}>Deep Web (Nivel 2)</h2>
//                 </div>

//                 <div className={`grid grid-cols-1 sm:grid-cols-2 gap-4 ${!isLevel2Unlocked ? 'opacity-40 grayscale pointer-events-none' : ''}`}>
//                   {SCENARIOS.filter(s => s.level === 2).map(s => (
//                     <button key={s.id} onClick={() => selectScenario(s)} 
//                       className={`${glassPanelClass} hover:bg-red-500/10 hover:border-red-500/50 hover:-translate-y-1 p-5 text-left group`}>
//                       <div className="flex justify-between items-start mb-2">
//                         <h3 className="text-lg font-black text-white group-hover:text-red-300 transition-colors uppercase leading-tight">{s.title}</h3>
//                         {stats.bestTimes[s.id] && (
//                           <span className="bg-red-500/20 text-red-300 px-2 py-0.5 rounded text-xs font-mono border border-red-500/30">
//                             {stats.bestTimes[s.id].toFixed(1)}s
//                           </span>
//                         )}
//                       </div>
//                       <p className="text-xs text-red-200/50 uppercase font-bold">Rogue Agent: {s.npcName}</p>
//                     </button>
//                   ))}
//                 </div>
//               </div>
//             </div>

//             {/* Side Console */}
//             <div className="lg:col-span-4 flex flex-col gap-4">
//               <h2 className="text-xs font-bold text-white/30 uppercase tracking-widest pl-1">Consolă Control</h2>
              
//               <button onClick={() => setGameState(GameState.ARCHIVE)} 
//                 className={`${glassPanelClass} p-5 hover:bg-yellow-500/10 hover:border-yellow-500/50 flex items-center space-x-4 group text-left`}>
//                 <div className="h-10 w-10 rounded-full bg-yellow-500/20 flex items-center justify-center text-xl group-hover:scale-110 transition-transform">📜</div>
//                 <div>
//                   <span className="block text-sm font-black text-white group-hover:text-yellow-400 uppercase">Arhiva Temporală</span>
//                   <span className="text-xs text-white/40">Reguli & Protocoale</span>
//                 </div>
//               </button>

//               <button onClick={() => setIsDossierOpen(true)} 
//                 className={`${glassPanelClass} p-5 hover:bg-blue-500/10 hover:border-blue-500/50 flex items-center space-x-4 group text-left`}>
//                 <div className="h-10 w-10 rounded-full bg-blue-500/20 flex items-center justify-center text-xl group-hover:scale-110 transition-transform">📁</div>
//                 <div>
//                   <span className="block text-sm font-black text-white group-hover:text-blue-400 uppercase">Dosar Personal</span>
//                   <span className="text-xs text-white/40">Analiză Performanță</span>
//                 </div>
//               </button>
//             </div>
//           </div>
//         </div>

//         {/* Modal Dosar - Glass Effect */}
//         {isDossierOpen && (
//           <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-lg transition-all">
//             <div className="max-w-4xl w-full bg-[#121212]/90 border border-green-500/30 rounded-3xl p-6 md:p-10 relative shadow-2xl overflow-y-auto max-h-[90vh]">
//               <button onClick={() => setIsDossierOpen(false)} className="absolute top-6 right-6 h-8 w-8 rounded-full bg-white/10 flex items-center justify-center text-white hover:bg-red-500 hover:text-white transition-colors">✕</button>
              
//               <h2 className="text-2xl md:text-4xl font-black text-white uppercase tracking-tighter mb-8 pb-4 border-b border-white/10">
//                 Diagnostic Agent <span className="text-green-500">Active</span>
//               </h2>

//               <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
//                 <div>
//                   <h3 className="text-xs font-bold text-red-400 uppercase mb-4 tracking-widest flex items-center gap-2">
//                     <span className="inline-block w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
//                     Zone de Risc
//                   </h3>
//                   <div className="space-y-4 pr-2">
//                     {topMistakes.length > 0 ? topMistakes.map(([mistake, count], idx) => (
//                       <div key={idx} className="bg-white/5 rounded-xl p-3 border border-white/5">
//                         <div className="flex justify-between items-center text-xs md:text-sm mb-2 font-bold text-gray-200">
//                           <span className="uppercase">{mistake}</span>
//                           <span className="bg-red-500/20 text-red-400 px-2 py-0.5 rounded text-[10px]">{count} ERR</span>
//                         </div>
//                         <div className="h-1.5 w-full bg-gray-800 rounded-full overflow-hidden">
//                           <div className="h-full bg-gradient-to-r from-red-600 to-red-400 rounded-full" 
//                                style={{ width: `${((count as number) / (maxMistakeCount as number)) * 100}%` }} />
//                         </div>
//                       </div>
//                     )) : <p className="text-sm text-green-400 italic">Nicio anomalie detectată. Performanță optimă.</p>}
//                   </div>
//                 </div>

//                 <div className="flex flex-col gap-4">
//                   <div className="bg-green-500/5 p-6 rounded-2xl border border-green-500/20 relative overflow-hidden">
//                     <div className="absolute top-0 right-0 w-32 h-32 bg-green-500/10 rounded-full blur-2xl -mr-10 -mt-10 pointer-events-none"></div>
//                     <span className="block text-xs text-green-400 uppercase font-bold mb-4">Sumar Executiv</span>
//                     <div className="grid grid-cols-2 gap-4">
//                       <div>
//                         <span className="block text-xs uppercase text-white/50 mb-1">Sesiuni</span>
//                         <span className="text-4xl font-black text-white tracking-tighter">{stats.totalSessions}</span>
//                       </div>
//                       <div>
//                         <span className="block text-xs uppercase text-white/50 mb-1">Misiuni Complete</span>
//                         <span className="text-4xl font-black text-white tracking-tighter">{Object.keys(stats.bestTimes).length}</span>
//                       </div>
//                     </div>
//                   </div>
//                 </div>
//               </div>
//             </div>
//           </div>
//         )}
//       </div>
//     );
//   }

//   // --- ARCHIVE STATE ---
//   if (gameState === GameState.ARCHIVE) {
//     return (
//       <div className="min-h-screen flex flex-col p-4 md:p-8 bg-[#0a0a0a] overflow-y-auto">
//         <div className="max-w-7xl mx-auto w-full mb-20">
//           <div className="sticky top-0 z-20 bg-[#0a0a0a]/80 backdrop-blur-md py-4 mb-8 flex justify-between items-center border-b border-white/10">
//             <h1 className="text-2xl md:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-200 to-yellow-600 uppercase tracking-tighter">
//               Arhiva Temporală
//             </h1>
//             <button onClick={() => setGameState(GameState.MENU)} className="bg-white/10 hover:bg-white/20 text-white text-xs font-bold px-6 py-3 rounded-full transition-all border border-white/10 backdrop-blur-md">
//               ÎNAPOI LA MENIU
//             </button>
//           </div>
          
//           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
//             {GRAMMAR_ARCHIVE.map((item, idx) => (
//               <div key={idx} className={`${glassPanelClass} p-6 hover:border-yellow-500/40 hover:shadow-[0_0_20px_rgba(234,179,8,0.1)] group`}>
//                 <div className="flex justify-between items-start mb-4">
//                   <h2 className="text-xl font-bold text-white group-hover:text-yellow-400 transition-colors uppercase">{item.title}</h2>
//                   <span className="text-2xl opacity-20 group-hover:opacity-100 transition-opacity">💡</span>
//                 </div>
                
//                 <div className="bg-black/40 rounded-lg p-3 mb-4 border border-white/5">
//                   <code className="text-sm text-yellow-200 font-mono block">{item.syntax}</code>
//                 </div>
                
//                 <p className="text-sm text-gray-300 italic mb-6 leading-relaxed">"{item.useCase}"</p>
                
//                 <div className="flex items-center gap-2 mt-auto pt-4 border-t border-white/5">
//                   <span className="text-xs font-bold text-red-400 uppercase">Atenție:</span>
//                   <p className="text-xs text-red-300/80">{item.commonError}</p>
//                 </div>
//               </div>
//             ))}
//           </div>
//         </div>
//       </div>
//     );
//   }

//   // --- BRIEFING STATE ---
//   if (gameState === GameState.BRIEFING && currentScenario) {
//     const isLvl2 = currentScenario.level === 2;
//     const themeColor = isLvl2 ? "text-red-500" : "text-green-500";
//     const btnGradient = isLvl2 ? "from-red-600 to-red-800" : "from-green-600 to-green-800";
    
//     return (
//       <div className="min-h-screen flex items-center justify-center p-4 bg-[#050505] bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-gray-800/20 via-black to-black">
//         <div className={`max-w-2xl w-full p-8 md:p-12 ${glassPanelClass} flex flex-col relative`}>
          
//           {/* Header Badge */}
//           <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-white/20 to-transparent"></div>
          
//           <div className="mb-8 text-center">
//             <span className={`inline-block px-3 py-1 mb-4 rounded-full bg-white/5 border border-white/10 text-[10px] uppercase tracking-[0.3em] font-bold ${themeColor}`}>
//               Mission Briefing
//             </span>
//             <h2 className={`text-4xl md:text-6xl font-black uppercase tracking-tighter leading-none mb-2 text-white`}>
//               {currentScenario.title}
//             </h2>
//           </div>

//           <div className="bg-black/30 p-6 rounded-xl border border-white/5 mb-10 overflow-hidden relative">
//             <div className={`absolute top-0 left-0 w-1 h-full ${isLvl2 ? 'bg-red-500' : 'bg-green-500'}`}></div>
//             <p className="text-lg md:text-xl text-gray-200 font-medium leading-relaxed italic">
//               "{currentScenario.story}"
//             </p>
//           </div>

//           <button onClick={startPlaying} 
//             className={`w-full py-4 rounded-xl text-lg md:text-xl font-black text-white uppercase tracking-widest bg-gradient-to-r ${btnGradient} hover:shadow-[0_0_30px_rgba(0,0,0,0.5)] hover:scale-[1.02] active:scale-[0.98] transition-all border border-white/10`}>
//             Inițiază Sincronizarea
//           </button>
//         </div>
//       </div>
//     );
//   }

//   // --- PLAYING STATE ---
//   if (gameState === GameState.PLAYING && currentScenario) {
//     const q = currentScenario.questions[questionIndex];
//     const isLvl2 = currentScenario.level === 2;
    
//     // Liquid Progress Bar Logic
//     const progressWidth = isTimerActive ? ((timer / INITIAL_TIMER) * 100) : 100;
//     const barColor = timer < 4.0 ? 'bg-red-500 shadow-[0_0_20px_#ef4444]' : (isLvl2 ? 'bg-red-500' : 'bg-green-500');

//     return (
//       <div className="min-h-screen flex flex-col relative bg-[#0a0a0a] overflow-hidden">
        
//         {/* Liquid Timer Bar (Top) */}
//         <div className="fixed top-0 left-0 w-full h-3 bg-gray-900/50 backdrop-blur-sm z-50">
//           <div className={`h-full transition-all duration-100 ease-linear rounded-r-full ${barColor}`} style={{ width: `${progressWidth}%` }} />
//         </div>

//         <div className="flex-1 flex flex-col items-center justify-center max-w-5xl mx-auto w-full p-4 md:p-8 relative z-10">
          
//           {/* Metadata */}
//           <div className="w-full flex justify-between text-xs font-bold text-white/30 uppercase tracking-widest mb-6">
//             <span>SEC: {questionIndex + 1} / {currentScenario.questions.length}</span>
//             <span>LEVEL: {currentScenario.level}</span>
//           </div>

//           {/* Question Card - Glass */}
//           <div className={`${glassPanelClass} w-full p-8 md:p-14 mb-8 flex flex-col items-center text-center`}>
//             <div className={`mb-6 text-sm font-bold uppercase tracking-[0.2em] px-4 py-2 rounded-full bg-white/5 ${isLvl2 ? 'text-red-400' : 'text-green-400'}`}>
//               {currentScenario.npcName}
//             </div>
            
//             <div className="text-2xl md:text-5xl font-bold text-white leading-tight mb-8 drop-shadow-lg">
//               "{q.text}"
//             </div>

//             {isTimerActive && (
//               <div className="animate-fade-in px-6 py-3 bg-yellow-500/10 border border-yellow-500/20 rounded-lg text-yellow-300 text-sm md:text-base font-medium">
//                 Hint: {q.hint}
//               </div>
//             )}
//           </div>

//           {/* Input Area */}
//           <div className="w-full max-w-3xl mt-auto md:mb-12">
//             {!isTimerActive ? (
//               <button onClick={startTimer} 
//                 className={`w-full py-6 rounded-2xl border border-white/10 backdrop-blur-md bg-white/5 text-xl md:text-3xl font-black text-white hover:bg-white/10 transition-all uppercase tracking-widest shadow-2xl`}>
//                 [ Deschide Canalul ]
//               </button>
//             ) : (
//               <div className="relative group">
//                 <div className={`absolute -inset-1 rounded-2xl blur opacity-25 group-hover:opacity-50 transition duration-200 ${isLvl2 ? 'bg-red-600' : 'bg-green-600'}`}></div>
//                 <div className="relative bg-black rounded-2xl border border-white/20 p-2 flex items-center">
//                   <span className={`pl-6 pr-4 text-3xl animate-pulse ${isLvl2 ? 'text-red-500' : 'text-green-500'}`}>&gt;</span>
//                   <input 
//                     ref={inputRef} 
//                     type="text" 
//                     value={userInput} 
//                     onChange={(e) => setUserInput(e.target.value)} 
//                     onKeyDown={(e) => { if (e.key === 'Enter') handleNextQuestion(userInput); }} 
//                     className="w-full bg-transparent p-4 text-xl md:text-3xl text-white font-bold placeholder-white/20 focus:outline-none" 
//                     placeholder="Scrie răspunsul..." 
//                     autoFocus 
//                   />
//                   <div className="pr-6 text-right">
//                     <span className={`block text-2xl font-black font-mono ${timer < 4 ? 'text-red-500 scale-110' : 'text-white/50'} transition-transform`}>
//                       {timer.toFixed(1)}s
//                     </span>
//                   </div>
//                 </div>
//               </div>
//             )}
//           </div>
//         </div>
//       </div>
//     );
//   }

//   // --- RESULTS STATE ---
//   if (gameState === GameState.LOADING_ROAST || gameState === GameState.RESULTS) {
//     const finalAnswersWithErrors = userAnswers.filter(a => a.errors.length > 0 || (a.suggestions && a.suggestions.length > 0));
    
//     return (
//       <div className="min-h-screen flex flex-col p-4 md:p-8 bg-[#0a0a0a] text-white">
//         <div className="max-w-5xl mx-auto w-full pb-20">
          
//           <h1 className="text-4xl md:text-7xl font-black text-center mb-12 bg-clip-text text-transparent bg-gradient-to-b from-white to-gray-500 uppercase tracking-tighter">
//             Raport Misiune
//           </h1>
          
//           <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
//             {/* Stats Card */}
//             <div className={`${glassPanelClass} p-8 flex flex-col justify-center items-center`}>
//               <h2 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">Timp de Reacție</h2>
//               <div className="text-6xl font-black text-white mb-2 tracking-tighter">{totalTime.toFixed(2)}s</div>
//               <div className={`text-sm font-bold uppercase px-3 py-1 rounded-full ${finalAnswersWithErrors.length === 0 ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
//                 {finalAnswersWithErrors.length === 0 ? 'Perfecțiune' : `${finalAnswersWithErrors.length} Erori`}
//               </div>
//             </div>
            
//             {/* AI Verdict Card */}
//             <div className={`${glassPanelClass} p-8 border-red-500/20 bg-gradient-to-br from-red-950/30 to-black`}>
//               <h2 className="text-xs font-bold text-red-400/70 uppercase tracking-widest mb-4 border-b border-red-500/20 pb-2">Verdict AI</h2>
//               <p className="text-lg md:text-xl text-gray-200 font-medium italic leading-relaxed">
//                 {gameState === GameState.LOADING_ROAST ? (
//                   <span className="animate-pulse">Se analizează datele biometrice și gramaticale...</span>
//                 ) : (
//                   `"${roast}"`
//                 )}
//               </p>
//             </div>
//           </div>

//           <div className="space-y-6 mb-16">
//             {finalAnswersWithErrors.map((ans, i) => (
//               <div key={i} className="bg-[#151515] rounded-xl p-6 border-l-4 border-red-500 shadow-lg">
//                 <div className="flex justify-between items-start mb-4">
//                   <div className="text-xs font-bold text-gray-500 uppercase tracking-widest">Întrebare {i+1}</div>
//                 </div>
                
//                 <p className="text-sm md:text-base text-gray-300 mb-2 opacity-70">{ans.questionText}</p>
//                 <div className="flex items-center gap-3 mb-6">
//                   <span className="text-red-500 font-bold">✖</span>
//                   <span className="text-xl md:text-2xl text-white font-bold line-through decoration-red-500/50">{ans.answer}</span>
//                 </div>

//                 <div className="space-y-3 bg-red-500/5 p-4 rounded-lg border border-red-500/10">
//                   {ans.errors.map((err, ei) => (
//                     <div key={ei} className="flex items-start gap-2 text-sm text-red-200">
//                       <span className="font-bold text-red-400 uppercase text-xs mt-0.5">Eroare:</span> 
//                       {err.message}
//                     </div>
//                   ))}
//                 </div>
                
//                 {ans.suggestions && (
//                   <div className="mt-4 flex flex-wrap gap-2">
//                     <span className="text-xs font-bold text-green-500 uppercase py-1.5">Corect ar fi:</span>
//                     {ans.suggestions.map((sug, si) => (
//                       <span key={si} className="px-3 py-1 bg-green-500/10 border border-green-500/30 text-green-300 rounded-md text-sm font-mono">
//                         {sug}
//                       </span>
//                     ))}
//                   </div>
//                 )}
//               </div>
//             ))}
//           </div>

//           <button onClick={resetGame} 
//             className="block w-full md:w-auto mx-auto px-16 py-5 rounded-full bg-white text-black font-black text-lg hover:scale-105 transition-transform shadow-[0_0_40px_rgba(255,255,255,0.3)] uppercase tracking-widest">
//             Reboot System
//           </button>
//         </div>
//       </div>
//     )
//   }
// };

// export default App;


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
      try { setStats(JSON.parse(saved)); } catch (e) { console.error("Failed to load stats"); }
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
      if (currentBest === undefined || newTime < currentBest) updatedBestTimes[scenarioId] = newTime;
      const updatedMistakes = { ...prev.mistakeFrequency };
      answers.forEach(ans => {
        ans.errors.forEach(err => {
          const key = formatErrorKey(err.message);
          updatedMistakes[key] = (updatedMistakes[key] || 0) + 1;
        });
      });
      const newState = { bestTimes: updatedBestTimes, mistakeFrequency: updatedMistakes, totalSessions: prev.totalSessions + 1 };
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
    const detectedErrors: { message: string; explanation: string }[] = [];
    GRAMMAR_RULES.forEach(rule => {
      if (rule.regex.test(finalAnswer)) {
        const categoryTemplates = TEMPLATES[rule.templateCategory] || TEMPLATES.general;
        detectedErrors.push({ message: rule.message, explanation: getRandomFromList(categoryTemplates) });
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
      const penaltySeconds = updatedAnswers.reduce((acc, curr) => acc + curr.errors.length * 10, 0);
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
            if (!alreadyLogged) newErrors.push({ message: aiData.errorDetected, explanation: "Detectat de subrutina AI." });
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
          if (prev <= 0.1) { handleNextQuestion(userInput); return INITIAL_TIMER; }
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

  /* ═══════════════════════════════════════════════════
     LIQUID GLASS DESIGN SYSTEM
     ═══════════════════════════════════════════════════ */

  // Inline keyframes for animations
  const globalStyles = `
    @keyframes float {
      0%, 100% { transform: translateY(0px) rotate(0deg); }
      33% { transform: translateY(-8px) rotate(1deg); }
      66% { transform: translateY(4px) rotate(-1deg); }
    }
    @keyframes shimmer {
      0% { background-position: -200% center; }
      100% { background-position: 200% center; }
    }
    @keyframes glow-pulse {
      0%, 100% { opacity: 0.4; }
      50% { opacity: 0.8; }
    }
    @keyframes slide-up {
      from { opacity: 0; transform: translateY(30px); }
      to { opacity: 1; transform: translateY(0); }
    }
    @keyframes border-dance {
      0%, 100% { border-color: rgba(52,211,153,0.2); }
      50% { border-color: rgba(52,211,153,0.5); }
    }
    @keyframes spin-slow {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }
    @keyframes typing-cursor {
      0%, 100% { opacity: 1; }
      50% { opacity: 0; }
    }
    .animate-float { animation: float 6s ease-in-out infinite; }
    .animate-shimmer {
      background-size: 200% auto;
      animation: shimmer 3s linear infinite;
    }
    .animate-glow-pulse { animation: glow-pulse 2s ease-in-out infinite; }
    .animate-slide-up { animation: slide-up 0.5s ease-out forwards; }
    .animate-border-dance { animation: border-dance 2s ease-in-out infinite; }
    .animate-spin-slow { animation: spin-slow 20s linear infinite; }
    .animate-typing { animation: typing-cursor 0.8s step-end infinite; }

    /* Liquid Glass Base */
    .glass {
      background: linear-gradient(135deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.02) 100%);
      backdrop-filter: blur(20px) saturate(1.8);
      -webkit-backdrop-filter: blur(20px) saturate(1.8);
      border: 1px solid rgba(255,255,255,0.12);
      box-shadow: 
        0 8px 32px rgba(0,0,0,0.4),
        inset 0 1px 0 rgba(255,255,255,0.1),
        inset 0 -1px 0 rgba(255,255,255,0.05);
    }
    .glass-strong {
      background: linear-gradient(135deg, rgba(255,255,255,0.12) 0%, rgba(255,255,255,0.04) 100%);
      backdrop-filter: blur(30px) saturate(2);
      -webkit-backdrop-filter: blur(30px) saturate(2);
      border: 1px solid rgba(255,255,255,0.18);
      box-shadow: 
        0 12px 40px rgba(0,0,0,0.5),
        inset 0 2px 0 rgba(255,255,255,0.15),
        inset 0 -1px 0 rgba(255,255,255,0.05);
    }
    .glass-green {
      background: linear-gradient(135deg, rgba(34,197,94,0.08) 0%, rgba(34,197,94,0.02) 100%);
      backdrop-filter: blur(20px);
      border: 1px solid rgba(34,197,94,0.2);
      box-shadow: 0 8px 32px rgba(0,0,0,0.3), 0 0 20px rgba(34,197,94,0.05);
    }
    .glass-red {
      background: linear-gradient(135deg, rgba(239,68,68,0.08) 0%, rgba(239,68,68,0.02) 100%);
      backdrop-filter: blur(20px);
      border: 1px solid rgba(239,68,68,0.2);
      box-shadow: 0 8px 32px rgba(0,0,0,0.3), 0 0 20px rgba(239,68,68,0.05);
    }
    .glass-yellow {
      background: linear-gradient(135deg, rgba(234,179,8,0.08) 0%, rgba(234,179,8,0.02) 100%);
      backdrop-filter: blur(20px);
      border: 1px solid rgba(234,179,8,0.2);
      box-shadow: 0 8px 32px rgba(0,0,0,0.3), 0 0 20px rgba(234,179,8,0.05);
    }

    /* Shine overlay */
    .glass-shine::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 50%;
      background: linear-gradient(180deg, rgba(255,255,255,0.06) 0%, transparent 100%);
      border-radius: inherit;
      pointer-events: none;
    }

    /* Scrollbar styling */
    ::-webkit-scrollbar { width: 6px; }
    ::-webkit-scrollbar-track { background: transparent; }
    ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 3px; }
    ::-webkit-scrollbar-thumb:hover { background: rgba(255,255,255,0.2); }

    /* Title gradient */
    .title-gradient {
      background: linear-gradient(135deg, #34d399 0%, #6ee7b7 25%, #a7f3d0 50%, #6ee7b7 75%, #34d399 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }
    .title-gradient-red {
      background: linear-gradient(135deg, #f87171 0%, #fca5a5 50%, #f87171 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }

    /* Safe area padding for mobile */
    .safe-bottom { padding-bottom: env(safe-area-inset-bottom, 16px); }
  `;

  // ─── Background Orbs Component ──────────────────────────
  const BackgroundOrbs = ({ color = 'green' }: { color?: 'green' | 'red' | 'yellow' | 'blue' }) => {
    const colors: Record<string, string[]> = {
      green: ['rgba(34,197,94,0.12)', 'rgba(16,185,129,0.08)', 'rgba(52,211,153,0.06)'],
      red: ['rgba(239,68,68,0.12)', 'rgba(220,38,38,0.08)', 'rgba(248,113,113,0.06)'],
      yellow: ['rgba(234,179,8,0.12)', 'rgba(202,138,4,0.08)', 'rgba(250,204,21,0.06)'],
      blue: ['rgba(59,130,246,0.12)', 'rgba(37,99,235,0.08)', 'rgba(96,165,250,0.06)'],
    };
    const c = colors[color];
    return (
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute top-[-20%] left-[-10%] w-[60vw] h-[60vw] rounded-full blur-[120px] animate-float" style={{ background: c[0], animationDelay: '0s' }} />
        <div className="absolute bottom-[-15%] right-[-10%] w-[50vw] h-[50vw] rounded-full blur-[100px] animate-float" style={{ background: c[1], animationDelay: '2s' }} />
        <div className="absolute top-[40%] right-[20%] w-[30vw] h-[30vw] rounded-full blur-[80px] animate-float" style={{ background: c[2], animationDelay: '4s' }} />
      </div>
    );
  };

  // ─── Stat Chip Component ────────────────────────────────
  const StatChip = ({ icon, label, value, accent = 'green' }: { icon: string; label: string; value: string | number; accent?: string }) => {
    const accentColors: Record<string, string> = {
      green: 'text-emerald-400',
      red: 'text-red-400',
      yellow: 'text-yellow-400',
      blue: 'text-blue-400',
      white: 'text-white',
    };
    return (
      <div className="glass rounded-2xl p-4 flex flex-col items-center justify-center gap-1 relative glass-shine min-h-[90px]">
        <span className="text-2xl mb-1">{icon}</span>
        <span className="text-[10px] md:text-xs text-white/40 uppercase font-semibold tracking-wider text-center leading-tight">{label}</span>
        <span className={`text-lg md:text-xl font-black ${accentColors[accent] || 'text-white'}`}>{value}</span>
      </div>
    );
  };

  /* ═══════════════════════════════════════════════════
     RENDER: MENU STATE
     ═══════════════════════════════════════════════════ */
  if (gameState === GameState.MENU) {
    return (
      <>
        <style>{globalStyles}</style>
        <div className="min-h-screen flex flex-col items-center p-4 md:p-8 bg-[#060a0f] text-white relative overflow-y-auto safe-bottom">
          <BackgroundOrbs color="green" />

          <div className="w-full max-w-6xl z-10 relative">

            {/* ── HEADER ── */}
            <header className="text-center pt-6 pb-8 md:pt-10 md:pb-12 animate-slide-up">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass text-xs text-emerald-300/80 font-semibold uppercase tracking-[0.25em] mb-5">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                System Online
              </div>
              <h1 className="text-[2.5rem] leading-none md:text-8xl font-black title-gradient tracking-tighter uppercase mb-3">
                Stăpânul<br className="md:hidden" /> Timpului
              </h1>
              <p className="text-white/30 font-medium text-xs md:text-sm tracking-[0.2em] uppercase">
                Temporal Synchronization Hub v2.1
              </p>
            </header>

            {/* ── STATS BAR ── */}
            <section className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-10 animate-slide-up" style={{ animationDelay: '0.1s' }}>
              <StatChip icon="🎮" label="Sesiuni" value={stats.totalSessions} accent="white" />
              <StatChip icon={isLevel2Unlocked ? "🔓" : "🔒"} label="Deep Web" value={isLevel2Unlocked ? 'ON' : 'OFF'} accent={isLevel2Unlocked ? 'green' : 'red'} />
              <StatChip icon="⚡" label="Erori" value={Object.values(stats.mistakeFrequency).reduce((a, b) => (a as number) + (b as number), 0) as number} accent="yellow" />
              <StatChip icon="🛡️" label="Status" value="OPTIM" accent="green" />
            </section>

            {/* ── MAIN GRID ── */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 mb-16">

              {/* Missions Column */}
              <div className="lg:col-span-8 space-y-10">

                {/* Level 1 Missions */}
                <div className="animate-slide-up" style={{ animationDelay: '0.2s' }}>
                  <div className="flex items-center gap-3 mb-5">
                    <div className="h-8 w-8 rounded-xl bg-emerald-500/20 flex items-center justify-center text-lg">🚀</div>
                    <div>
                      <h2 className="text-base md:text-lg font-bold text-white">Misiuni de Bază</h2>
                      <p className="text-xs text-white/30">Completează toate pentru a debloca Level 2</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4">
                    {SCENARIOS.filter(s => s.level === 1).map((s, idx) => (
                      <button
                        key={s.id}
                        onClick={() => selectScenario(s)}
                        className="glass-green rounded-2xl p-5 text-left group relative glass-shine hover:scale-[1.02] hover:shadow-[0_0_30px_rgba(34,197,94,0.15)] active:scale-[0.98] transition-all duration-300"
                        style={{ animationDelay: `${0.3 + idx * 0.05}s` }}
                      >
                        {/* Completion indicator */}
                        {stats.bestTimes[s.id] && (
                          <div className="absolute top-3 right-3 h-6 w-6 rounded-full bg-emerald-500/20 flex items-center justify-center">
                            <span className="text-emerald-400 text-xs">✓</span>
                          </div>
                        )}

                        <h3 className="text-base md:text-lg font-bold text-white group-hover:text-emerald-300 transition-colors uppercase leading-tight mb-2 pr-8">
                          {s.title}
                        </h3>

                        <div className="flex items-center justify-between">
                          <p className="text-xs text-emerald-400/60 font-semibold uppercase tracking-wide">
                            👤 {s.npcName}
                          </p>
                          {stats.bestTimes[s.id] && (
                            <span className="text-xs font-mono text-emerald-300/80 bg-emerald-500/10 px-2 py-0.5 rounded-lg">
                              ⏱ {stats.bestTimes[s.id].toFixed(1)}s
                            </span>
                          )}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Level 2 Missions */}
                <div className="animate-slide-up" style={{ animationDelay: '0.4s' }}>
                  <div className="flex items-center gap-3 mb-5">
                    <div className={`h-8 w-8 rounded-xl flex items-center justify-center text-lg ${isLevel2Unlocked ? 'bg-red-500/20' : 'bg-white/5'}`}>
                      {isLevel2Unlocked ? '🔥' : '🔒'}
                    </div>
                    <div>
                      <h2 className={`text-base md:text-lg font-bold ${isLevel2Unlocked ? 'text-white' : 'text-white/30'}`}>Deep Web — Nivel 2</h2>
                      <p className={`text-xs ${isLevel2Unlocked ? 'text-red-400/60' : 'text-white/20'}`}>
                        {isLevel2Unlocked ? 'Provocări avansate deblocate' : 'Completează toate misiunile de bază'}
                      </p>
                    </div>
                  </div>

                  <div className={`grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4 transition-all duration-500 ${!isLevel2Unlocked ? 'opacity-30 grayscale pointer-events-none select-none' : ''}`}>
                    {SCENARIOS.filter(s => s.level === 2).map((s, idx) => (
                      <button
                        key={s.id}
                        onClick={() => selectScenario(s)}
                        className="glass-red rounded-2xl p-5 text-left group relative glass-shine hover:scale-[1.02] hover:shadow-[0_0_30px_rgba(239,68,68,0.15)] active:scale-[0.98] transition-all duration-300"
                      >
                        {stats.bestTimes[s.id] && (
                          <div className="absolute top-3 right-3 h-6 w-6 rounded-full bg-red-500/20 flex items-center justify-center">
                            <span className="text-red-400 text-xs">✓</span>
                          </div>
                        )}

                        <h3 className="text-base md:text-lg font-bold text-white group-hover:text-red-300 transition-colors uppercase leading-tight mb-2 pr-8">
                          {s.title}
                        </h3>

                        <div className="flex items-center justify-between">
                          <p className="text-xs text-red-400/60 font-semibold uppercase tracking-wide">
                            🕵️ {s.npcName}
                          </p>
                          {stats.bestTimes[s.id] && (
                            <span className="text-xs font-mono text-red-300/80 bg-red-500/10 px-2 py-0.5 rounded-lg">
                              ⏱ {stats.bestTimes[s.id].toFixed(1)}s
                            </span>
                          )}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* ── SIDE PANEL ── */}
              <div className="lg:col-span-4 space-y-4 animate-slide-up" style={{ animationDelay: '0.35s' }}>
                <h2 className="text-xs font-semibold text-white/25 uppercase tracking-[0.2em] pl-1 mb-2">Consolă Acces Rapid</h2>

                <button
                  onClick={() => setGameState(GameState.ARCHIVE)}
                  className="w-full glass-yellow rounded-2xl p-5 flex items-center gap-4 group text-left relative glass-shine hover:scale-[1.02] active:scale-[0.98] transition-all duration-300"
                >
                  <div className="h-12 w-12 rounded-xl bg-yellow-500/15 flex items-center justify-center text-2xl group-hover:scale-110 transition-transform shrink-0">
                    📜
                  </div>
                  <div className="min-w-0">
                    <span className="block text-sm md:text-base font-bold text-white group-hover:text-yellow-300 transition-colors uppercase">Arhiva Temporală</span>
                    <span className="text-xs text-white/35 block truncate">Reguli & protocoale gramaticale</span>
                  </div>
                  <span className="ml-auto text-white/20 group-hover:text-white/50 transition-colors text-lg">→</span>
                </button>

                <button
                  onClick={() => setIsDossierOpen(true)}
                  className="w-full glass rounded-2xl p-5 flex items-center gap-4 group text-left relative glass-shine hover:scale-[1.02] hover:border-blue-500/30 active:scale-[0.98] transition-all duration-300"
                >
                  <div className="h-12 w-12 rounded-xl bg-blue-500/15 flex items-center justify-center text-2xl group-hover:scale-110 transition-transform shrink-0">
                    📊
                  </div>
                  <div className="min-w-0">
                    <span className="block text-sm md:text-base font-bold text-white group-hover:text-blue-300 transition-colors uppercase">Dosar Personal</span>
                    <span className="text-xs text-white/35 block truncate">Statistici & analiză performanță</span>
                  </div>
                  <span className="ml-auto text-white/20 group-hover:text-white/50 transition-colors text-lg">→</span>
                </button>

                {/* Mini progress hint */}
                <div className="glass rounded-2xl p-4 mt-2">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-sm">🏆</span>
                    <span className="text-xs font-semibold text-white/50 uppercase tracking-wider">Progres Global</span>
                  </div>
                  <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-emerald-500 to-emerald-300 rounded-full transition-all duration-700"
                      style={{ width: `${(Object.keys(stats.bestTimes).length / SCENARIOS.length) * 100}%` }}
                    />
                  </div>
                  <p className="text-[10px] text-white/30 mt-2 text-right font-mono">
                    {Object.keys(stats.bestTimes).length}/{SCENARIOS.length} misiuni
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* ── DOSSIER MODAL ── */}
          {isDossierOpen && (
            <div className="fixed inset-0 z-[100] flex items-end md:items-center justify-center bg-black/50 backdrop-blur-xl transition-all" onClick={() => setIsDossierOpen(false)}>
              <div
                className="w-full md:max-w-3xl bg-[#0d1117]/95 border border-white/10 rounded-t-3xl md:rounded-3xl p-6 md:p-10 relative max-h-[85vh] overflow-y-auto shadow-2xl animate-slide-up"
                onClick={e => e.stopPropagation()}
              >
                {/* Drag handle on mobile */}
                <div className="md:hidden w-10 h-1 rounded-full bg-white/20 mx-auto mb-6" />

                <button
                  onClick={() => setIsDossierOpen(false)}
                  className="absolute top-5 right-5 h-9 w-9 rounded-full glass flex items-center justify-center text-white/60 hover:text-white hover:bg-red-500/20 transition-all text-sm font-bold"
                >
                  ✕
                </button>

                <div className="flex items-center gap-3 mb-8">
                  <div className="h-10 w-10 rounded-xl bg-blue-500/20 flex items-center justify-center text-xl">📊</div>
                  <div>
                    <h2 className="text-xl md:text-3xl font-black text-white uppercase tracking-tight">Diagnostic Agent</h2>
                    <p className="text-xs text-white/30">Analiză detaliată performanță</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">

                  {/* Error Analysis */}
                  <div>
                    <h3 className="flex items-center gap-2 text-xs font-bold text-red-400 uppercase mb-5 tracking-widest">
                      <span className="h-2 w-2 rounded-full bg-red-500 animate-pulse" />
                      Zone de Risc
                    </h3>
                    <div className="space-y-3">
                      {topMistakes.length > 0 ? topMistakes.map(([mistake, count], idx) => (
                        <div key={idx} className="glass rounded-xl p-4">
                          <div className="flex justify-between items-center text-sm mb-2">
                            <span className="font-semibold text-white/80 uppercase text-xs">{mistake}</span>
                            <span className="bg-red-500/15 text-red-400 px-2 py-0.5 rounded-lg text-[10px] font-bold">{count}×</span>
                          </div>
                          <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-red-600 to-red-400 rounded-full transition-all duration-500"
                              style={{ width: `${((count as number) / (maxMistakeCount as number)) * 100}%` }}
                            />
                          </div>
                        </div>
                      )) : (
                        <div className="glass-green rounded-xl p-5 text-center">
                          <span className="text-2xl block mb-2">✨</span>
                          <p className="text-sm text-emerald-300 font-medium">Nicio anomalie detectată!</p>
                          <p className="text-xs text-white/30 mt-1">Performanță impecabilă.</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Summary */}
                  <div className="space-y-4">
                    <div className="glass-green rounded-2xl p-6 relative overflow-hidden">
                      <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/10 rounded-full blur-2xl -mr-6 -mt-6 pointer-events-none" />
                      <span className="text-xs text-emerald-400 uppercase font-bold tracking-wider block mb-5">Sumar Executiv</span>
                      <div className="grid grid-cols-2 gap-6">
                        <div>
                          <span className="text-xs text-white/40 uppercase block mb-1">Sesiuni</span>
                          <span className="text-4xl md:text-5xl font-black text-white tracking-tighter">{stats.totalSessions}</span>
                        </div>
                        <div>
                          <span className="text-xs text-white/40 uppercase block mb-1">Completate</span>
                          <span className="text-4xl md:text-5xl font-black text-white tracking-tighter">{Object.keys(stats.bestTimes).length}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </>
    );
  }

  /* ═══════════════════════════════════════════════════
     RENDER: ARCHIVE STATE
     ═══════════════════════════════════════════════════ */
  if (gameState === GameState.ARCHIVE) {
    return (
      <>
        <style>{globalStyles}</style>
        <div className="min-h-screen flex flex-col bg-[#060a0f] text-white overflow-y-auto safe-bottom">
          <BackgroundOrbs color="yellow" />

          {/* Sticky header */}
          <div className="sticky top-0 z-30 px-4 md:px-8 py-4 bg-[#060a0f]/70 backdrop-blur-xl border-b border-white/5">
            <div className="max-w-7xl mx-auto flex justify-between items-center">
              <div className="flex items-center gap-3">
                <span className="text-2xl">📜</span>
                <h1 className="text-xl md:text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-200 to-amber-500 uppercase tracking-tight">
                  Arhiva Temporală
                </h1>
              </div>
              <button
                onClick={() => setGameState(GameState.MENU)}
                className="glass rounded-full px-5 py-2.5 text-xs font-bold text-white/70 hover:text-white hover:bg-white/10 transition-all uppercase tracking-wider"
              >
                ← Meniu
              </button>
            </div>
          </div>

          <div className="max-w-7xl mx-auto w-full px-4 md:px-8 py-8 relative z-10">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {GRAMMAR_ARCHIVE.map((item, idx) => (
                <div
                  key={idx}
                  className="glass-yellow rounded-2xl p-6 relative glass-shine group hover:scale-[1.02] transition-all duration-300 animate-slide-up"
                  style={{ animationDelay: `${idx * 0.05}s` }}
                >
                  <div className="flex items-start justify-between mb-4">
                    <h2 className="text-lg md:text-xl font-bold text-white group-hover:text-yellow-300 transition-colors uppercase leading-tight pr-4">
                      {item.title}
                    </h2>
                    <span className="text-xl opacity-30 group-hover:opacity-80 transition-opacity shrink-0">📖</span>
                  </div>

                  <div className="bg-black/30 rounded-xl p-4 mb-4 border border-white/5">
                    <code className="text-sm md:text-base text-yellow-200/90 font-mono leading-relaxed block">
                      {item.syntax}
                    </code>
                  </div>

                  <p className="text-sm text-white/50 italic mb-5 leading-relaxed">
                    "{item.useCase}"
                  </p>

                  <div className="flex items-start gap-2 pt-4 border-t border-white/5">
                    <span className="text-red-400 text-xs mt-0.5 shrink-0">⚠️</span>
                    <p className="text-xs text-red-300/70 font-medium leading-relaxed">
                      {item.commonError}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </>
    );
  }

  /* ═══════════════════════════════════════════════════
     RENDER: BRIEFING STATE
     ═══════════════════════════════════════════════════ */
  if (gameState === GameState.BRIEFING && currentScenario) {
    const isLvl2 = currentScenario.level === 2;
    return (
      <>
        <style>{globalStyles}</style>
        <div className="min-h-screen flex items-center justify-center p-4 bg-[#060a0f] relative overflow-hidden safe-bottom">
          <BackgroundOrbs color={isLvl2 ? 'red' : 'green'} />

          <div className={`max-w-2xl w-full ${isLvl2 ? 'glass-red' : 'glass-green'} rounded-3xl p-7 md:p-12 relative glass-shine z-10 animate-slide-up`}>
            
            {/* Top accent line */}
            <div className={`absolute top-0 left-1/2 -translate-x-1/2 w-24 h-1 rounded-b-full ${isLvl2 ? 'bg-red-500' : 'bg-emerald-500'}`} />

            <div className="text-center mb-8">
              <span className={`inline-block px-4 py-1.5 rounded-full text-[10px] md:text-xs uppercase tracking-[0.3em] font-bold mb-5 ${isLvl2 ? 'bg-red-500/15 text-red-400 border border-red-500/20' : 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20'}`}>
                Mission Briefing
              </span>

              <h2 className="text-3xl md:text-6xl font-black uppercase tracking-tighter leading-[0.9] text-white mb-2">
                {currentScenario.title}
              </h2>
            </div>

            <div className="bg-black/20 rounded-2xl p-6 md:p-8 mb-8 relative overflow-hidden border border-white/5">
              <div className={`absolute top-0 left-0 w-1 h-full rounded-full ${isLvl2 ? 'bg-red-500' : 'bg-emerald-500'}`} />
              <p className="text-base md:text-xl text-white/85 font-medium leading-relaxed italic pl-4">
                "{currentScenario.story}"
              </p>
            </div>

            <button
              onClick={startPlaying}
              className={`w-full py-4 md:py-5 rounded-2xl text-base md:text-xl font-black text-white uppercase tracking-widest transition-all duration-300 border border-white/10 hover:scale-[1.02] active:scale-[0.98] ${
                isLvl2
                  ? 'bg-gradient-to-r from-red-600 to-red-700 hover:shadow-[0_0_40px_rgba(239,68,68,0.3)]'
                  : 'bg-gradient-to-r from-emerald-600 to-emerald-700 hover:shadow-[0_0_40px_rgba(34,197,94,0.3)]'
              }`}
            >
              🚀 Inițiază Sincronizarea
            </button>
          </div>
        </div>
      </>
    );
  }

  /* ═══════════════════════════════════════════════════
     RENDER: PLAYING STATE
     ═══════════════════════════════════════════════════ */
  if (gameState === GameState.PLAYING && currentScenario) {
    const q = currentScenario.questions[questionIndex];
    const isLvl2 = currentScenario.level === 2;
    const progressWidth = isTimerActive ? (timer / INITIAL_TIMER) * 100 : 100;
    const isUrgent = timer < 4.0;
    const barGradient = isUrgent
      ? 'bg-gradient-to-r from-red-600 to-red-400'
      : isLvl2
        ? 'bg-gradient-to-r from-red-600 to-red-400'
        : 'bg-gradient-to-r from-emerald-600 to-emerald-400';

    return (
      <>
        <style>{globalStyles}</style>
        <div className="min-h-screen flex flex-col relative bg-[#060a0f] overflow-hidden safe-bottom">
          <BackgroundOrbs color={isLvl2 ? 'red' : 'green'} />

          {/* Liquid Timer Bar */}
          <div className="fixed top-0 left-0 w-full h-2 md:h-3 bg-white/5 z-50 backdrop-blur-sm">
            <div
              className={`h-full transition-all duration-100 ease-linear rounded-r-full ${barGradient} ${isUrgent ? 'shadow-[0_0_20px_rgba(239,68,68,0.5)]' : ''}`}
              style={{ width: `${progressWidth}%` }}
            />
          </div>

          <div className="flex-1 flex flex-col max-w-4xl mx-auto w-full p-4 md:p-8 relative z-10 pt-6">

            {/* Metadata bar */}
            <div className="flex justify-between items-center text-xs font-semibold text-white/25 uppercase tracking-widest mb-4 md:mb-8">
              <span className="glass rounded-full px-3 py-1.5 text-[10px]">
                {questionIndex + 1} / {currentScenario.questions.length}
              </span>
              <span className="glass rounded-full px-3 py-1.5 text-[10px]">
                Level {currentScenario.level}
              </span>
            </div>

            {/* Question Card */}
            <div className="flex-1 flex flex-col justify-center">
              <div className="glass-strong rounded-3xl p-6 md:p-12 mb-6 md:mb-10 text-center glass-shine animate-slide-up">
                <div className={`inline-flex items-center gap-2 mb-5 md:mb-8 px-4 py-2 rounded-full text-xs font-bold uppercase tracking-[0.15em] ${
                  isLvl2 ? 'bg-red-500/10 text-red-400 border border-red-500/15' : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/15'
                }`}>
                  <span className={`h-1.5 w-1.5 rounded-full ${isLvl2 ? 'bg-red-400' : 'bg-emerald-400'} animate-pulse`} />
                  {currentScenario.npcName}
                </div>

                <div className={`text-xl md:text-4xl lg:text-5xl font-bold leading-tight md:leading-snug mb-6 md:mb-8 transition-colors duration-300 ${
                  isTimerActive
                    ? isLvl2 ? 'text-red-100' : 'text-emerald-100'
                    : 'text-white'
                }`}>
                  "{q.text}"
                </div>

                {isTimerActive && q.hint && (
                  <div className="inline-flex items-center gap-2 px-5 py-3 bg-yellow-500/10 border border-yellow-500/15 rounded-xl text-yellow-300/80 text-sm md:text-base font-medium animate-slide-up">
                    <span>💡</span> {q.hint}
                  </div>
                )}
              </div>

              {/* Input Area */}
              <div className="w-full max-w-3xl mx-auto mb-6 md:mb-12">
                {!isTimerActive ? (
                  <button
                    onClick={startTimer}
                    className={`w-full py-5 md:py-7 rounded-2xl glass-strong text-lg md:text-2xl font-black text-white/70 hover:text-white uppercase tracking-widest hover:scale-[1.02] active:scale-[0.98] transition-all duration-300 animate-border-dance`}
                  >
                    [ Deschide Canalul ]
                  </button>
                ) : (
                  <div className="relative group animate-slide-up">
                    {/* Outer glow */}
                    <div className={`absolute -inset-1 rounded-2xl blur-md opacity-30 group-focus-within:opacity-60 transition-opacity duration-300 ${isLvl2 ? 'bg-red-600' : 'bg-emerald-600'}`} />

                    <div className="relative glass-strong rounded-2xl flex items-center overflow-hidden">
                      {/* Cursor indicator */}
                      <span className={`pl-5 pr-3 text-2xl md:text-3xl animate-typing font-mono ${isLvl2 ? 'text-red-500' : 'text-emerald-500'}`}>
                        ▌
                      </span>

                      <input
                        ref={inputRef}
                        type="text"
                        value={userInput}
                        onChange={(e) => setUserInput(e.target.value)}
                        onKeyDown={(e) => { if (e.key === 'Enter') handleNextQuestion(userInput); }}
                        className="w-full bg-transparent py-4 md:py-5 text-lg md:text-2xl text-white font-semibold placeholder-white/15 focus:outline-none"
                        placeholder="Scrie răspunsul..."
                        autoFocus
                      />

                      {/* Timer display */}
                      <div className={`pr-5 shrink-0 text-right transition-all duration-200 ${isUrgent ? 'scale-110' : ''}`}>
                        <span className={`block text-xl md:text-2xl font-black font-mono ${isUrgent ? 'text-red-400 animate-pulse' : 'text-white/40'}`}>
                          {timer.toFixed(1)}
                        </span>
                        <span className="text-[9px] text-white/20 uppercase">sec</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </>
    );
  }

  /* ═══════════════════════════════════════════════════
     RENDER: RESULTS STATE
     ═══════════════════════════════════════════════════ */
  if (gameState === GameState.LOADING_ROAST || gameState === GameState.RESULTS) {
    const finalAnswersWithErrors = userAnswers.filter(a => a.errors.length > 0 || (a.suggestions && a.suggestions.length > 0));
    const isLoading = gameState === GameState.LOADING_ROAST;
    const isPerfect = finalAnswersWithErrors.length === 0;

    return (
      <>
        <style>{globalStyles}</style>
        <div className="min-h-screen flex flex-col bg-[#060a0f] text-white safe-bottom">
          <BackgroundOrbs color={isPerfect ? 'green' : 'blue'} />

          <div className="max-w-5xl mx-auto w-full px-4 md:px-8 py-8 relative z-10 pb-24">

            {/* Header */}
            <div className="text-center mb-10 md:mb-14 animate-slide-up">
              <span className="inline-block text-4xl mb-4">{isPerfect ? '🏆' : '📋'}</span>
              <h1 className="text-3xl md:text-6xl font-black bg-clip-text text-transparent bg-gradient-to-b from-white via-white to-white/40 uppercase tracking-tighter mb-2">
                Raport Misiune
              </h1>
              <p className="text-white/30 text-sm">Analiză completă a performanței</p>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 mb-10 md:mb-14">
              {/* Time Card */}
              <div className="glass-strong rounded-3xl p-8 flex flex-col items-center justify-center text-center glass-shine animate-slide-up" style={{ animationDelay: '0.1s' }}>
                <span className="text-xs font-bold text-white/30 uppercase tracking-widest mb-4">Timp Total</span>
                <div className="text-5xl md:text-7xl font-black text-white tracking-tighter mb-3">
                  {totalTime.toFixed(1)}<span className="text-2xl text-white/30">s</span>
                </div>
                <div className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-bold ${
                  isPerfect ? 'bg-emerald-500/15 text-emerald-400' : 'bg-red-500/15 text-red-400'
                }`}>
                  <span>{isPerfect ? '✨' : '⚡'}</span>
                  {isPerfect ? 'Zero Erori!' : `${finalAnswersWithErrors.length} erori detectate`}
                </div>
              </div>

              {/* AI Verdict Card */}
              <div className="glass-red rounded-3xl p-8 relative glass-shine animate-slide-up" style={{ animationDelay: '0.2s' }}>
                <div className="flex items-center gap-2 mb-4">
                  <span className="text-lg">🤖</span>
                  <span className="text-xs font-bold text-red-400/60 uppercase tracking-widest">Verdict AI</span>
                </div>
                <p className="text-base md:text-lg text-white/80 font-medium italic leading-relaxed">
                  {isLoading ? (
                    <span className="animate-pulse text-white/40">Se procesează datele biometrice și gramaticale...</span>
                  ) : (
                    `"${roast}"`
                  )}
                </p>
              </div>
            </div>

            {/* Error Details */}
            {finalAnswersWithErrors.length > 0 && (
              <div className="space-y-4 md:space-y-6 mb-12 md:mb-16">
                <h2 className="text-xs font-bold text-white/25 uppercase tracking-widest flex items-center gap-2 pl-1">
                  <span className="h-2 w-2 rounded-full bg-red-500" />
                  Erori Detaliate
                </h2>

                {finalAnswersWithErrors.map((ans, i) => (
                  <div
                    key={i}
                    className="glass rounded-2xl p-5 md:p-7 border-l-4 border-red-500/60 animate-slide-up"
                    style={{ animationDelay: `${0.3 + i * 0.05}s` }}
                  >
                    {/* Question Context */}
                    <div className="flex items-center gap-2 text-xs text-white/30 font-semibold uppercase tracking-wider mb-3">
                      <span className="bg-white/5 rounded-lg px-2 py-0.5">#{i + 1}</span>
                      <span className="truncate">{ans.questionText}</span>
                    </div>

                    {/* Wrong Answer */}
                    <div className="flex items-center gap-3 mb-5 bg-red-500/5 rounded-xl p-4 border border-red-500/10">
                      <span className="text-red-500 text-lg shrink-0">✖</span>
                      <span className="text-lg md:text-xl text-white font-bold line-through decoration-red-500/40 decoration-2">{ans.answer}</span>
                    </div>

                    {/* Error Messages */}
                    <div className="space-y-2 mb-5">
                      {ans.errors.map((err, ei) => (
                        <div key={ei} className="flex items-start gap-2 text-sm text-white/60 bg-white/3 rounded-lg p-3">
                          <span className="text-red-400 font-bold text-xs uppercase mt-0.5 shrink-0">Eroare:</span>
                          <span className="leading-relaxed">{err.message}</span>
                        </div>
                      ))}
                    </div>

                    {/* Correct Suggestions */}
                    {ans.suggestions && ans.suggestions.length > 0 && (
                      <div className="pt-4 border-t border-white/5">
                        <span className="flex items-center gap-2 text-xs font-bold text-emerald-400 uppercase mb-3">
                          <span>✅</span> Variante corecte
                        </span>
                        <div className="flex flex-wrap gap-2">
                          {ans.suggestions.map((sug, si) => (
                            <span key={si} className="px-4 py-2 bg-emerald-500/10 border border-emerald-500/20 text-emerald-200 rounded-xl text-sm font-mono">
                              {sug}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Reboot Button */}
            <div className="flex justify-center animate-slide-up" style={{ animationDelay: '0.5s' }}>
              <button
                onClick={resetGame}
                className="w-full md:w-auto px-12 md:px-20 py-5 rounded-2xl bg-white text-[#060a0f] font-black text-lg uppercase tracking-widest hover:scale-105 active:scale-95 transition-all duration-300 shadow-[0_0_60px_rgba(255,255,255,0.15)]"
              >
                🔄 Reboot System
              </button>
            </div>
          </div>
        </div>
      </>
    );
  }

  return null;
};

export default App;