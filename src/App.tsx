/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Trophy, 
  Zap, 
  Skull, 
  Timer, 
  ChevronRight, 
  Menu, 
  Info, 
  RotateCcw, 
  Home,
  CheckCircle2,
  XCircle,
  TrendingUp,
  Brain,
  BarChart2,
  Activity,
  Users,
  Calendar,
  Bell,
  Settings,
  X,
  Send,
  Twitter,
  ExternalLink,
  ArrowLeft
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { QUESTIONS } from './questions';
import { GameState, LeaderboardEntry, Question } from './types';

const INITIAL_TIME = 30;

export default function App() {
  const [gameState, setGameState] = useState<GameState>({
    status: 'menu',
    currentQuestionIndex: 0,
    score: 0,
    timeLeft: INITIAL_TIME,
    isBossMode: false,
    answers: [],
  });

  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>(() => {
    const saved = localStorage.getItem('crypto_battle_leaderboard');
    return saved ? JSON.parse(saved) : [
      { name: 'Satoshi', score: 2500, date: '2024-01-01' },
      { name: 'Vitalik', score: 2100, date: '2024-01-02' },
      { name: 'HODLer', score: 1800, date: '2024-01-03' },
    ];
  });

  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Sound Effects
  const playSound = useCallback((type: 'correct' | 'wrong' | 'tick' | 'start' | 'finish') => {
    if (isMuted) return;
    const sounds = {
      correct: 'https://assets.mixkit.co/active_storage/sfx/2000/2000-preview.mp3',
      wrong: 'https://assets.mixkit.co/active_storage/sfx/2004/2004-preview.mp3',
      tick: 'https://assets.mixkit.co/active_storage/sfx/2019/2019-preview.mp3',
      start: 'https://assets.mixkit.co/active_storage/sfx/2013/2013-preview.mp3',
      finish: 'https://assets.mixkit.co/active_storage/sfx/2017/2017-preview.mp3',
    };
    const audio = new Audio(sounds[type]);
    audio.volume = type === 'tick' ? 0.2 : 0.5;
    audio.play().catch(() => {}); // Ignore autoplay blocks
  }, [isMuted]);

  const currentQuestion = QUESTIONS[gameState.currentQuestionIndex];

  const startTimer = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setGameState(prev => {
        if (prev.timeLeft <= 1) {
          handleAnswer(-1); // Time out
          return prev;
        }
        if (prev.timeLeft <= 6) {
          playSound('tick');
        }
        return { ...prev, timeLeft: prev.timeLeft - 1 };
      });
    }, 1000);
  }, [playSound]);

  const stopTimer = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
  }, []);

  const handleStartGame = (boss: boolean) => {
    playSound('start');
    setGameState({
      status: 'playing',
      currentQuestionIndex: 0,
      score: 0,
      timeLeft: INITIAL_TIME,
      isBossMode: boss,
      answers: [],
    });
    setSelectedOption(null);
    setShowExplanation(false);
    startTimer();
  };

  const handleAnswer = (optionIndex: number) => {
    if (selectedOption !== null || gameState.status !== 'playing') return;
    
    stopTimer();
    setSelectedOption(optionIndex);
    
    const isCorrect = optionIndex === currentQuestion.correctAnswer;
    const multiplier = gameState.isBossMode ? 2 : 1;
    const timeBonus = Math.floor(gameState.timeLeft * 10);
    const basePoints = isCorrect ? (gameState.isBossMode ? 200 : 100) : 0;
    const pointsEarned = isCorrect ? (basePoints + timeBonus) * multiplier : 0;
    
    if (isCorrect) {
      playSound('correct');
      confetti({
        particleCount: 40,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#9333ea', '#c026d3', '#ffffff']
      });
    } else {
      playSound('wrong');
    }

    setGameState(prev => ({
      ...prev,
      score: prev.score + pointsEarned,
      answers: [...prev.answers, { 
        questionId: currentQuestion.id, 
        isCorrect, 
        timeTaken: INITIAL_TIME - prev.timeLeft 
      }]
    }));

    setShowExplanation(true);
  };

  const nextQuestion = () => {
    if (gameState.currentQuestionIndex >= QUESTIONS.length - 1) {
      finishGame();
    } else {
      setGameState(prev => ({
        ...prev,
        currentQuestionIndex: prev.currentQuestionIndex + 1,
        timeLeft: INITIAL_TIME,
      }));
      setSelectedOption(null);
      setShowExplanation(false);
      startTimer();
    }
  };

  const finishGame = () => {
    playSound('finish');
    setGameState(prev => ({ ...prev, status: 'finished' }));
    stopTimer();
    
    // Save to leaderboard
    const newEntry: LeaderboardEntry = {
      name: 'Player', // In a real app we'd ask for a name
      score: gameState.score,
      date: new Date().toISOString().split('T')[0],
    };
    
    const updatedLeaderboard = [...leaderboard, newEntry]
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);
    
    setLeaderboard(updatedLeaderboard);
    localStorage.setItem('crypto_battle_leaderboard', JSON.stringify(updatedLeaderboard));
    
    confetti({
      particleCount: 150,
      spread: 100,
      origin: { y: 0.5 },
      colors: ['#9333ea', '#c026d3', '#ffffff']
    });
  };

  useEffect(() => {
    return () => stopTimer();
  }, [stopTimer]);

  const [showSideMenu, setShowSideMenu] = useState(false);
  const [showAnalytics, setShowAnalytics] = useState(false);

  const renderHeader = () => (
    <header className="fixed top-0 left-0 right-0 z-50 p-4 flex justify-between items-center bg-white/80 dark:bg-[#050505]/80 backdrop-blur-md border-b border-zinc-100 dark:border-white/5 pointer-events-none">
      <div className="flex items-center gap-3 pointer-events-auto">
        {(gameState.status !== 'menu' || showAnalytics) && (
          <button 
            id="header-back-btn"
            onClick={() => {
              if (showAnalytics) {
                setShowAnalytics(false);
              } else {
                setGameState(prev => ({ ...prev, status: 'menu' }));
                stopTimer();
              }
            }}
            className="w-10 h-10 bg-zinc-100 dark:bg-zinc-900 rounded-xl flex items-center justify-center hover:bg-zinc-200 dark:hover:bg-zinc-800 transition-colors text-zinc-600 dark:text-zinc-400 cursor-pointer active:scale-95"
          >
            <ArrowLeft size={20} />
          </button>
        )}
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center shadow-lg shadow-purple-500/20">
          <span className="text-white font-bold text-lg">V</span>
        </div>
      </div>
      
      <div className="flex items-center gap-3 pointer-events-auto">
        <button 
          id="sound-toggle-btn"
          onClick={() => setIsMuted(!isMuted)}
          className="w-10 h-10 bg-zinc-100 dark:bg-zinc-900 rounded-xl flex items-center justify-center hover:bg-zinc-200 dark:hover:bg-zinc-800 transition-colors text-zinc-600 dark:text-zinc-400"
        >
          {isMuted ? <XCircle size={20} /> : <Activity size={20} />}
        </button>
        <button 
          id="enable-notifications-btn"
          className="flex items-center gap-2 px-4 py-2 bg-zinc-900 text-white rounded-full text-xs font-bold hover:bg-zinc-800 transition-colors shadow-sm"
        >
          <Bell size={14} />
          Enable Notifications
        </button>
        
        <button 
          id="settings-btn"
          className="w-10 h-10 bg-zinc-100 dark:bg-zinc-900 rounded-xl flex items-center justify-center hover:bg-zinc-200 dark:hover:bg-zinc-800 transition-colors"
        >
          <Settings size={20} className="text-zinc-600 dark:text-zinc-400" />
        </button>

        <button 
          id="analytics-toggle-btn"
          onClick={() => setShowAnalytics(!showAnalytics)}
          className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${showAnalytics ? 'bg-purple-600 text-white' : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-800'}`}
        >
          <BarChart2 size={20} />
        </button>

        <button 
          id="global-menu-btn"
          onClick={() => setShowSideMenu(true)}
          className="w-10 h-10 bg-zinc-100 dark:bg-zinc-900 rounded-xl flex items-center justify-center hover:bg-zinc-200 dark:hover:bg-zinc-800 transition-colors"
        >
          <Menu size={20} className="text-zinc-600 dark:text-zinc-400" />
        </button>
      </div>
    </header>
  );

  const renderAnalytics = () => (
    <AnimatePresence>
      {showAnalytics && (
        <motion.div 
          initial={{ opacity: 0, x: '100%' }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: '100%' }}
          transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          className="fixed inset-0 z-[100] bg-white dark:bg-[#050505] overflow-y-auto pt-24 pb-12"
        >
          <div className="max-w-xl mx-auto px-6">
            <div className="flex justify-between items-center mb-8">
              <div className="flex items-center gap-3">
                <BarChart2 className="text-blue-600" size={24} />
                <h2 className="text-xl font-black tracking-tight text-zinc-900 dark:text-white uppercase">VERSE ANALYTICS</h2>
              </div>
              <button 
                id="analytics-back-btn"
                onClick={() => setShowAnalytics(false)}
                className="flex items-center gap-2 px-4 py-2 bg-zinc-100 dark:bg-zinc-900 rounded-full text-xs font-bold text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-800 transition-colors"
              >
                <ArrowLeft size={16} />
                BACK
              </button>
            </div>

            <div className="space-y-6">
              {/* Total Reach Card */}
              <div className="bg-white dark:bg-zinc-900/50 rounded-[2.5rem] p-10 shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-none border border-zinc-100 dark:border-white/5 relative">
                <div className="flex justify-between items-start mb-6">
                  <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center">
                    <TrendingUp className="text-blue-500" size={24} />
                  </div>
                  <span className="px-4 py-1.5 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 text-sm font-bold rounded-full">
                    +12%
                  </span>
                </div>
                <h3 className="text-6xl font-black text-zinc-900 dark:text-white mb-2">132</h3>
                <p className="text-zinc-400 text-sm font-bold uppercase tracking-widest">Total Reach</p>
              </div>

              {/* Active Nodes Card */}
              <div className="bg-white dark:bg-zinc-900/50 rounded-[2.5rem] p-10 shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-none border border-zinc-100 dark:border-white/5">
                <div className="flex justify-between items-start mb-6">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center">
                    <Activity className="text-emerald-500" size={24} />
                  </div>
                  <div className="flex items-center gap-2 px-4 py-1.5 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 text-sm font-bold rounded-full">
                    <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                    LIVE
                  </div>
                </div>
                <h3 className="text-6xl font-black text-zinc-900 dark:text-white mb-2">2</h3>
                <p className="text-zinc-400 text-sm font-bold uppercase tracking-widest">Active Nodes</p>
              </div>

              {/* Total Events Card */}
              <div className="bg-white dark:bg-zinc-900/50 rounded-[2.5rem] p-10 shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-none border border-zinc-100 dark:border-white/5">
                <div className="flex justify-between items-start mb-6">
                  <div className="w-12 h-12 rounded-2xl bg-purple-50 dark:bg-purple-900/20 flex items-center justify-center">
                    <Calendar className="text-purple-500" size={24} />
                  </div>
                </div>
                <h3 className="text-6xl font-black text-zinc-900 dark:text-white mb-2">5</h3>
                <p className="text-zinc-400 text-sm font-bold uppercase tracking-widest">Total Events</p>
              </div>

              {/* Weekly Engagement Chart */}
              <div className="bg-white dark:bg-zinc-900/50 rounded-[2.5rem] p-10 shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-none border border-zinc-100 dark:border-white/5">
                <div className="flex justify-between items-center mb-10">
                  <h4 className="text-zinc-400 text-xs font-bold uppercase tracking-widest">Weekly Engagement</h4>
                  <span className="text-zinc-400 text-xs">Last 7 Days</span>
                </div>
                
                <div className="flex items-end justify-between h-56 gap-3">
                  {[
                    { day: 'Mon', val: 30 },
                    { day: 'Tue', val: 35 },
                    { day: 'Wed', val: 32 },
                    { day: 'Thu', val: 65 },
                    { day: 'Fri', val: 28 },
                    { day: 'Sat', val: 25 },
                    { day: 'Sun', val: 40, active: true },
                  ].map((d, i) => (
                    <div key={i} className="flex-1 flex flex-col items-center gap-4 group relative">
                      <motion.div 
                        initial={{ height: 0 }}
                        animate={{ height: `${d.val}%` }}
                        className={`w-full rounded-xl transition-all duration-500 ${d.active ? 'bg-blue-600' : 'bg-zinc-200 dark:bg-zinc-800 group-hover:bg-zinc-300 dark:group-hover:bg-zinc-700'}`}
                      />
                      <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider">{d.day}</span>
                      
                      {d.active && (
                        <div className="absolute -top-16 bg-zinc-900 text-white p-3 rounded-xl text-xs shadow-2xl border border-white/10 whitespace-nowrap z-10">
                          Sun<br/>visits : 24
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-12 flex justify-center gap-8">
              {['Upcoming', 'Live', 'Past', 'All'].map((tab) => (
                <button 
                  key={tab}
                  className={`text-sm font-bold transition-all ${tab === 'Upcoming' ? 'text-zinc-900 dark:text-white underline underline-offset-8 decoration-2' : 'text-zinc-400 hover:text-zinc-200'}`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  const renderSideMenu = () => (
    <AnimatePresence>
      {showSideMenu && (
        <>
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowSideMenu(false)}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60]"
          />
          <motion.div 
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed top-0 right-0 bottom-0 w-80 bg-zinc-950 border-l border-white/10 z-[70] p-8 flex flex-col"
          >
            <div className="flex justify-between items-center mb-12">
              <span className="text-xl font-black tracking-tighter">MENU</span>
              <button onClick={() => setShowSideMenu(false)} className="p-2 hover:bg-white/5 rounded-full">
                <XCircle size={24} />
              </button>
            </div>

            <nav className="flex flex-col gap-4">
              <button 
                onClick={() => { setGameState(prev => ({ ...prev, status: 'menu' })); setShowSideMenu(false); }}
                className="flex items-center gap-4 p-4 hover:bg-white/5 rounded-xl transition-colors text-left"
              >
                <Home size={20} className="text-purple-500" />
                <span className="font-bold">Home</span>
              </button>
              <button 
                onClick={() => { setGameState(prev => ({ ...prev, status: 'how-to-play' })); setShowSideMenu(false); }}
                className="flex items-center gap-4 p-4 hover:bg-white/5 rounded-xl transition-colors text-left"
              >
                <Info size={20} className="text-purple-500" />
                <span className="font-bold">How to Play</span>
              </button>
              <button 
                onClick={() => { handleStartGame(false); setShowSideMenu(false); }}
                className="flex items-center gap-4 p-4 hover:bg-white/5 rounded-xl transition-colors text-left"
              >
                <Zap size={20} className="text-purple-500" />
                <span className="font-bold">Start Normal Battle</span>
              </button>
              <button 
                onClick={() => { handleStartGame(true); setShowSideMenu(false); }}
                className="flex items-center gap-4 p-4 hover:bg-white/5 rounded-xl transition-colors text-left"
              >
                <Skull size={20} className="text-purple-500" />
                <span className="font-bold">Start Boss Mode</span>
              </button>
            </nav>

            <div className="mt-auto pt-8 border-t border-white/5">
              <p className="text-xs text-zinc-500 uppercase font-bold tracking-widest mb-4">Connect</p>
              <div className="flex flex-col gap-3">
                <a 
                  href="https://t.me/GetVerse/177601" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 text-zinc-400 hover:text-white transition-colors"
                >
                  <Send size={18} />
                  <span className="text-sm font-medium">Telegram</span>
                </a>
                <a 
                  href="https://x.com/VerseEcosystem" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 text-zinc-400 hover:text-white transition-colors"
                >
                  <Twitter size={18} />
                  <span className="text-sm font-medium">X @VerseEcosystem</span>
                </a>
              </div>
              <div className="mt-8 pt-6 border-t border-white/5">
                <p className="text-[10px] text-zinc-600 font-bold uppercase tracking-widest">Built by Xvdhes</p>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );

  const renderMenu = () => (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center min-h-screen p-6 pt-24 text-center"
    >
      <div className="mb-8 relative">
        <motion.div 
          animate={{ rotate: [0, 10, -10, 0] }}
          transition={{ repeat: Infinity, duration: 4 }}
          className="bg-purple-600 p-6 rounded-3xl shadow-2xl shadow-purple-500/40"
        >
          <Brain size={64} className="text-white" />
        </motion.div>
        <div className="absolute -top-4 -right-4 bg-fuchsia-500 p-2 rounded-full shadow-lg">
          <Zap size={24} className="text-white fill-current" />
        </div>
      </div>

      <h1 className="text-5xl md:text-7xl font-black mb-4 tracking-tighter bg-clip-text text-transparent bg-gradient-to-b from-white to-purple-400">
        CRYPTO BRAIN<br/>BATTLE
      </h1>
      <p className="text-zinc-400 text-lg mb-12 max-w-md">
        Test your blockchain knowledge in a high-stakes rapid-fire quiz.
      </p>

      <div className="flex flex-col gap-4 w-full max-w-xs">
        <button 
          id="btn-start-normal"
          onClick={() => handleStartGame(false)}
          className="btn-primary flex items-center justify-center gap-2 group"
        >
          START BATTLE
          <ChevronRight size={20} className="group-hover:translate-x-1 transition-transform" />
        </button>
        <button 
          id="btn-start-boss"
          onClick={() => handleStartGame(true)}
          className="btn-boss flex items-center justify-center gap-2 group"
        >
          <Skull size={20} />
          BOSS MODE (2X PTS)
          <ChevronRight size={20} className="group-hover:translate-x-1 transition-transform" />
        </button>
        <div className="grid grid-cols-2 gap-4 mt-4">
          <button 
            id="btn-how-to"
            onClick={() => setGameState(prev => ({ ...prev, status: 'how-to-play' }))}
            className="btn-secondary flex items-center justify-center gap-2"
          >
            <Info size={18} />
            HOW TO
          </button>
          <button 
            id="btn-menu-main"
            onClick={() => setShowSideMenu(true)}
            className="btn-secondary flex items-center justify-center gap-2"
          >
            <Menu size={18} />
            MENU
          </button>
        </div>
      </div>

      <div className="mt-16 w-full max-w-md">
        <h3 className="text-sm font-bold text-zinc-500 uppercase tracking-widest mb-4 flex items-center justify-center gap-2">
          <TrendingUp size={14} />
          TOP RANKINGS
        </h3>
        <div className="glass-panel p-4 space-y-3">
          {leaderboard.map((entry, i) => {
            const links: Record<string, string> = {
              'Satoshi': 'https://en.wikipedia.org/wiki/Satoshi_Nakamoto',
              'Vitalik': 'https://twitter.com/VitalikButerin',
              'HODLer': 'https://bitcointalk.org/index.php?topic=375643.0'
            };
            return (
              <a 
                key={i} 
                href={links[entry.name] || '#'} 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex justify-between items-center hover:bg-white/5 p-2 rounded-lg transition-colors group cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${i === 0 ? 'bg-yellow-500 text-black' : 'bg-zinc-800 text-zinc-400'}`}>
                    {i + 1}
                  </span>
                  <span className="font-medium group-hover:text-purple-400 transition-colors">{entry.name}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-purple-400 font-bold">{entry.score.toLocaleString()}</span>
                  <ExternalLink size={12} className="opacity-0 group-hover:opacity-100 transition-opacity text-zinc-500" />
                </div>
              </a>
            );
          })}
        </div>
      </div>

      <footer className="mt-16 pb-8 flex flex-col items-center gap-6">
        <div className="flex gap-8">
          <a 
            href="https://t.me/GetVerse/177601" 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-zinc-500 hover:text-purple-400 transition-colors flex items-center gap-2 text-sm font-bold"
          >
            <Send size={16} />
            TELEGRAM
          </a>
          <a 
            href="https://x.com/VerseEcosystem" 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-zinc-500 hover:text-purple-400 transition-colors flex items-center gap-2 text-sm font-bold"
          >
            <Twitter size={16} />
            X / TWITTER
          </a>
        </div>
        <div className="flex flex-col items-center gap-1">
          <p className="text-[10px] text-zinc-600 font-black uppercase tracking-[0.3em]">Built by Xvdhes</p>
          <div className="w-12 h-0.5 bg-purple-600/30 rounded-full" />
        </div>
      </footer>
    </motion.div>
  );

  const renderHowToPlay = () => (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex flex-col items-center justify-center min-h-screen p-6"
    >
      <div className="glass-panel p-8 max-w-lg w-full relative">
        <button 
          id="how-to-back-btn"
          onClick={() => setGameState(prev => ({ ...prev, status: 'menu' }))}
          className="absolute top-6 left-6 w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-white/10 transition-colors"
        >
          <ArrowLeft size={20} />
        </button>
        <h2 className="text-3xl font-black mb-6 mt-4 flex items-center gap-3">
          <Info className="text-purple-500" />
          HOW TO PLAY
        </h2>
        <div className="space-y-6 text-zinc-300">
          <div className="flex gap-4">
            <div className="bg-purple-600/20 p-3 rounded-xl h-fit">
              <Zap size={24} className="text-purple-400" />
            </div>
            <div>
              <h4 className="font-bold text-white mb-1">Rapid Fire</h4>
              <p className="text-sm">You have 10 questions. Answer as fast as possible to maximize your score.</p>
            </div>
          </div>
          <div className="flex gap-4">
            <div className="bg-fuchsia-600/20 p-3 rounded-xl h-fit">
              <Timer size={24} className="text-fuchsia-400" />
            </div>
            <div>
              <h4 className="font-bold text-white mb-1">30s Limit</h4>
              <p className="text-sm">Each question has a 30-second timer. If time runs out, you lose the points!</p>
            </div>
          </div>
          <div className="flex gap-4">
            <div className="bg-red-600/20 p-3 rounded-xl h-fit">
              <Skull size={24} className="text-red-400" />
            </div>
            <div>
              <h4 className="font-bold text-white mb-1">Boss Mode</h4>
              <p className="text-sm">Harder questions, but all points are DOUBLED. Only for true crypto masters.</p>
            </div>
          </div>
        </div>
        <button 
          id="btn-back-menu"
          onClick={() => setGameState(prev => ({ ...prev, status: 'menu' }))}
          className="btn-primary w-full mt-10"
        >
          GOT IT
        </button>
      </div>
    </motion.div>
  );

  const renderPlaying = () => (
    <div className="min-h-screen p-6 pt-24 flex flex-col max-w-2xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <div className="flex items-center gap-4">
          <button 
            id="btn-quit"
            onClick={() => {
              setGameState(prev => ({ ...prev, status: 'menu' }));
              stopTimer();
            }}
            className="p-2 hover:bg-white/10 rounded-lg transition-colors text-zinc-400"
          >
            <ArrowLeft size={24} />
          </button>
          <div>
            <p className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Question</p>
            <p className="text-xl font-black">{gameState.currentQuestionIndex + 1} <span className="text-zinc-600">/ {QUESTIONS.length}</span></p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Score</p>
          <p className="text-xl font-mono font-black text-purple-400">{gameState.score.toLocaleString()}</p>
        </div>
      </div>

      <div className="relative h-2 bg-zinc-800 rounded-full mb-12 overflow-hidden">
        <motion.div 
          initial={{ width: '100%' }}
          animate={{ width: `${(gameState.timeLeft / INITIAL_TIME) * 100}%` }}
          className={`h-full ${gameState.timeLeft < 10 ? 'bg-red-500' : 'bg-purple-500'}`}
        />
      </div>

      <AnimatePresence mode="wait">
        <motion.div 
          key={gameState.currentQuestionIndex}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          className="flex-1"
        >
          <div className="mb-8">
            {gameState.isBossMode && (
              <span className="inline-flex items-center gap-1 px-3 py-1 bg-red-500/20 text-red-400 text-xs font-bold rounded-full mb-4 border border-red-500/30">
                <Skull size={12} /> BOSS MODE ACTIVE
              </span>
            )}
            <h2 className="text-2xl md:text-3xl font-bold leading-tight">
              {currentQuestion.text}
            </h2>
          </div>

          <div className="grid gap-4">
            {currentQuestion.options.map((option, index) => {
              const isSelected = selectedOption === index;
              const isCorrect = index === currentQuestion.correctAnswer;
              const showResult = selectedOption !== null;

              let buttonClass = "glass-panel p-5 text-left transition-all flex items-center justify-between group ";
              if (!showResult) {
                buttonClass += "hover:bg-white/10 active:scale-[0.98]";
              } else {
                if (isCorrect) buttonClass += "bg-emerald-500/20 border-emerald-500/50 text-emerald-400";
                else if (isSelected) buttonClass += "bg-red-500/20 border-red-500/50 text-red-400";
                else buttonClass += "opacity-40";
              }

              return (
                <button
                  key={index}
                  id={`option-${index}`}
                  disabled={showResult}
                  onClick={() => handleAnswer(index)}
                  className={buttonClass}
                >
                  <span className="font-medium">{option}</span>
                  {showResult && isCorrect && <CheckCircle2 size={20} />}
                  {showResult && isSelected && !isCorrect && <XCircle size={20} />}
                </button>
              );
            })}
          </div>

          {showExplanation && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-8 p-6 bg-purple-900/20 border border-purple-500/30 rounded-2xl"
            >
              <p className="text-purple-300 text-sm italic mb-4">
                {currentQuestion.explanation}
              </p>
              <button 
                id="btn-next"
                onClick={nextQuestion}
                className="btn-primary w-full flex items-center justify-center gap-2"
              >
                {gameState.currentQuestionIndex === QUESTIONS.length - 1 ? 'FINISH' : 'NEXT QUESTION'}
                <ChevronRight size={20} />
              </button>
            </motion.div>
          )}
        </motion.div>
      </AnimatePresence>

      <div className="mt-auto pt-8 flex items-center justify-center gap-2 text-zinc-600">
        <Timer size={16} />
        <span className="font-mono font-bold">{gameState.timeLeft}s remaining</span>
      </div>
    </div>
  );

  const renderFinished = () => (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex flex-col items-center justify-center min-h-screen p-6 text-center"
    >
      <div className="mb-8">
        <Trophy size={80} className="text-yellow-500 mx-auto mb-4" />
        <h2 className="text-4xl font-black mb-2">BATTLE COMPLETE!</h2>
        <p className="text-zinc-400">You've survived the crypto gauntlet.</p>
      </div>

      <div className="glass-panel p-8 w-full max-w-sm mb-10">
        <p className="text-sm font-bold text-zinc-500 uppercase tracking-widest mb-2">Final Score</p>
        <p className="text-6xl font-black text-purple-400 font-mono mb-6">{gameState.score.toLocaleString()}</p>
        
        <div className="grid grid-cols-2 gap-4 border-t border-white/10 pt-6">
          <div>
            <p className="text-xs text-zinc-500 uppercase font-bold">Accuracy</p>
            <p className="text-xl font-bold">
              {Math.round((gameState.answers.filter(a => a.isCorrect).length / QUESTIONS.length) * 100)}%
            </p>
          </div>
          <div>
            <p className="text-xs text-zinc-500 uppercase font-bold">Mode</p>
            <p className="text-xl font-bold text-purple-400">{gameState.isBossMode ? 'BOSS' : 'NORMAL'}</p>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-4 w-full max-w-xs">
        <button 
          id="btn-play-again"
          onClick={() => handleStartGame(gameState.isBossMode)}
          className="btn-primary flex items-center justify-center gap-2"
        >
          <RotateCcw size={20} />
          PLAY AGAIN
        </button>
        <button 
          id="btn-return-menu"
          onClick={() => setGameState(prev => ({ ...prev, status: 'menu' }))}
          className="btn-secondary flex items-center justify-center gap-2"
        >
          <Home size={20} />
          BACK TO MENU
        </button>
      </div>
    </motion.div>
  );

  return (
    <main className="min-h-screen verse-gradient overflow-y-auto">
      {renderHeader()}
      {renderSideMenu()}
      {renderAnalytics()}
      {gameState.status === 'menu' && renderMenu()}
      {gameState.status === 'how-to-play' && renderHowToPlay()}
      {gameState.status === 'playing' && renderPlaying()}
      {gameState.status === 'finished' && renderFinished()}
    </main>
  );
}
