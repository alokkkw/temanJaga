/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { auth, db, handleFirestoreError, OperationType } from './services/firebase';
import { onAuthStateChanged, User, signInWithPopup, GoogleAuthProvider, signOut } from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp, collection, query, where, onSnapshot, addDoc, updateDoc } from 'firebase/firestore';
import { 
  Home, 
  ShieldCheck, 
  BookOpen, 
  Users, 
  User as UserIcon, 
  Search, 
  Plus, 
  ArrowRight,
  LogOut,
  AlertTriangle,
  AlertCircle,
  History,
  Languages,
  Mic,
  Camera,
  Share2,
  Bell,
  Heart,
  ChevronRight,
  Info,
  CheckCircle2,
  XCircle,
  X,
  Check,
  HelpCircle,
  Laptop,
  Lightbulb,
  HeartHandshake,
  Smile
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from './lib/utils';
import { analyzeMessage, simplifyLanguage, getDigitalHelp } from './services/gemini';
import { EDUCATION_ARTICLES, Article } from './data/education';

// --- Types ---
type Page = 'home' | 'check' | 'edu' | 'digitalHelp' | 'profile' | 'onboarding' | 'login' | 'result' | 'simplify';

interface AppUser {
  uid: string;
  displayName: string;
  email: string;
  photoURL?: string;
  familyRole?: 'Elder' | 'Guardian';
}

interface HelpRequest {
  id: string;
  elderId: string;
  elderName: string;
  checkResultId: string;
  status: 'alerted' | 'assisting' | 'resolved';
  riskLevel: 'warning' | 'danger';
  timestamp: any;
}

// --- Components ---

const Button = ({ 
  children, 
  onClick, 
  variant = 'primary', 
  className, 
  disabled,
  size = 'md'
}: { 
  children: React.ReactNode, 
  onClick?: () => void, 
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost' | 'outline',
  className?: string,
  disabled?: boolean,
  size?: 'sm' | 'md' | 'lg'
}) => {
  const baseStyles = "rounded-2xl font-bold transition-all active:scale-95 disabled:opacity-50 disabled:active:scale-100 flex items-center justify-center gap-2 select-none";
  const variants = {
    primary: "bg-primary-600 text-white shadow-lg shadow-primary-200 hover:bg-primary-700",
    secondary: "bg-slate-100 text-slate-700 hover:bg-slate-200 border-2 border-slate-100",
    danger: "bg-red-600 text-white shadow-lg shadow-red-200 hover:bg-red-700",
    ghost: "bg-transparent text-slate-500 hover:bg-slate-50",
    outline: "bg-white border-2 border-slate-200 text-slate-700 hover:border-primary-500 hover:text-primary-600 shadow-sm"
  };
  const sizes = {
    sm: "px-4 py-2.5 text-sm",
    md: "px-7 py-4.5 text-base",
    lg: "px-10 py-5.5 text-lg"
  };

  return (
    <button 
      onClick={onClick} 
      className={cn(baseStyles, variants[variant], sizes[size], className)}
      disabled={disabled}
    >
      {children}
    </button>
  );
};

const Card = ({ children, className, onClick }: { children: React.ReactNode, className?: string, onClick?: () => void }) => (
  <div 
    onClick={onClick}
    className={cn(
      "bg-white rounded-[2rem] p-7 border border-slate-200/60 shadow-sm transition-all active:scale-[0.98]", 
      onClick && "cursor-pointer hover:border-primary-400 hover:shadow-md", 
      className
    )}
  >
    {children}
  </div>
);

export default function App() {
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [activePage, setActivePage] = useState<Page>('home');
  const [analysisResult, setAnalysisResult] = useState<any>(null);
  const [simplifiedRes, setSimplifiedRes] = useState<string>('');

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [activePage]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      try {
        if (firebaseUser) {
          const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
          let currentUserData: AppUser;
          if (userDoc.exists()) {
            currentUserData = userDoc.data() as AppUser;
            setUser(currentUserData);
          } else {
            const newUser: any = {
              uid: firebaseUser.uid,
              displayName: firebaseUser.displayName || 'User',
              email: firebaseUser.email || '',
              photoURL: firebaseUser.photoURL || '',
              familyRole: 'Elder',
              createdAt: serverTimestamp()
            };
            await setDoc(doc(db, 'users', firebaseUser.uid), newUser);
            currentUserData = {
              uid: newUser.uid,
              displayName: newUser.displayName,
              email: newUser.email,
              photoURL: newUser.photoURL,
              familyRole: newUser.familyRole
            };
            setUser(currentUserData);
          }
          setActivePage('home');
        } else {
          setUser(null);
          setActivePage('login');
        }
      } catch (error) {
        console.error("Auth State Error:", error);
        // If user fails to load, still allow them to see the login page
        setUser(null);
        setActivePage('login');
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const handleLogin = async () => {
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error("Login Error:", error);
    }
  };

  const handleLogout = () => signOut(auth);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-primary-50">
        <motion.div 
          animate={{ scale: [1, 1.1, 1], rotate: [0, 5, -5, 0] }}
          transition={{ repeat: Infinity, duration: 2 }}
          className="flex flex-col items-center gap-4"
        >
          <div className="w-20 h-20 bg-gradient-to-tr from-primary-500 to-indigo-500 rounded-[2rem] flex items-center justify-center shadow-xl shadow-primary-200/50 relative">
            <HeartHandshake className="w-11 h-11 text-white" />
          </div>
          <span className="text-primary-700 font-display font-bold text-xl">TemanJaga</span>
        </motion.div>
      </div>
    );
  }

  if (!user || activePage === 'login') {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="w-full max-w-sm min-h-screen sm:min-h-0 sm:max-h-[90vh] sm:rounded-[2.5rem] bg-white shadow-2xl overflow-hidden relative border border-slate-100/80 flex flex-col justify-center">
          <AnimatePresence mode="wait">
            <LoginPage onLogin={handleLogin} />
          </AnimatePresence>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col md:flex-row">
      {/* SIDEBAR FOR LAPTOP/TABLET (md and up) */}
      <aside className="hidden md:flex md:flex-col md:w-64 bg-white border-r border-slate-200/60 h-screen sticky top-0 z-30 justify-between py-8 px-6">
        <div className="space-y-8">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-tr from-primary-500 to-indigo-500 rounded-2xl flex items-center justify-center shadow-lg shadow-primary-200/50">
              <HeartHandshake className="w-5.5 h-5.5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-display font-black text-slate-900 leading-none">TemanJaga</h1>
              <p className="text-[9px] text-slate-400 font-black uppercase tracking-[0.1em] mt-0.5">Pendamping Digital</p>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="flex flex-col gap-1.5">
            <SidebarNavButton 
              icon={<Home />} 
              label="Beranda" 
              active={activePage === 'home'} 
              onClick={() => setActivePage('home')} 
            />
            <SidebarNavButton 
              icon={<ShieldCheck />} 
              label="Cek Pesan" 
              active={activePage === 'check' || activePage === 'result'} 
              onClick={() => setActivePage('check')} 
            />
            <SidebarNavButton 
              icon={<HelpCircle />} 
              label="Bantuan Digital" 
              active={activePage === 'digitalHelp' || activePage === 'simplify'} 
              onClick={() => setActivePage('digitalHelp')} 
            />
            <SidebarNavButton 
              icon={<BookOpen />} 
              label="Edukasi Keamanan" 
              active={activePage === 'edu'} 
              onClick={() => setActivePage('edu')} 
            />
            <SidebarNavButton 
              icon={<UserIcon />} 
              label="Profil" 
              active={activePage === 'profile'} 
              onClick={() => setActivePage('profile')} 
            />
          </nav>
        </div>

        {/* Sidebar Footer - User profile */}
        <div className="space-y-4 pt-4 border-t border-slate-100">
          <div className="flex items-center gap-3">
            {user.photoURL ? (
              <img src={user.photoURL} alt={user.displayName} className="w-10 h-10 rounded-full border border-slate-100" referrerPolicy="no-referrer" />
            ) : (
              <div className="w-10 h-10 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600 font-bold text-sm">
                {user.displayName.charAt(0)}
              </div>
            )}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-slate-800 truncate">{user.displayName}</p>
              {user.familyRole === 'Elder' && (
                <p className="text-[10px] uppercase font-black tracking-wider text-primary-600 mt-0.5">
                  👴 Orang Tua
                </p>
              )}
            </div>
          </div>
          <button 
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-4 py-3 rounded-2xl text-slate-500 hover:text-red-600 hover:bg-red-50/50 transition-all font-bold text-sm"
          >
            <LogOut className="w-4 h-4" />
            Keluar Akun
          </button>
        </div>
      </aside>

      {/* WORKSPACE & CANVAS */}
      <div className="flex-1 flex flex-col min-h-screen relative md:bg-slate-50">
        <div className="w-full flex-1 md:max-w-4xl md:mx-auto md:p-8">
          {/* Main Content box - elegant fluid wide card on desktop, typical full screen on mobile */}
          <div className="w-full min-h-screen md:min-h-0 md:bg-white md:shadow-lg md:ring-1 md:ring-slate-200/40 md:rounded-[2.5rem] relative flex flex-col">
            <main className="flex-1 pb-24 md:pb-6">
              <AnimatePresence mode="wait">
                {activePage === 'home' && <HomePage user={user} setActivePage={setActivePage} />}
                {activePage === 'check' && <CheckPage setActivePage={setActivePage} setAnalysisResult={setAnalysisResult} user={user} />}
                {activePage === 'result' && <ResultPage data={analysisResult} setActivePage={setActivePage} user={user} />}
                {activePage === 'edu' && <EducationPage />}
                {activePage === 'digitalHelp' && <DigitalHelpPage setActivePage={setActivePage} />}
                {activePage === 'profile' && <ProfilePage user={user} onLogout={handleLogout} />}
                {activePage === 'simplify' && <SimplifyPage setActivePage={setActivePage} setSimplifiedRes={setSimplifiedRes} />}
              </AnimatePresence>
            </main>
          </div>
        </div>
      </div>

      {/* BOTTOM NAVIGATION FOR MOBILE SCREEN */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-100 px-6 py-3 flex justify-between items-center safe-area-bottom z-50 shadow-sm max-w-md mx-auto rounded-t-3xl">
        <NavButton icon={<Home />} label="Beranda" active={activePage === 'home'} onClick={() => setActivePage('home')} />
        <NavButton icon={<ShieldCheck />} label="Cek" active={activePage === 'check' || activePage === 'result'} onClick={() => setActivePage('check')} />
        <NavButton icon={<HelpCircle />} label="Bantuan" active={activePage === 'digitalHelp' || activePage === 'simplify'} onClick={() => setActivePage('digitalHelp')} />
        <NavButton icon={<BookOpen />} label="Edukasi" active={activePage === 'edu'} onClick={() => setActivePage('edu')} />
        <NavButton icon={<UserIcon />} label="Profil" active={activePage === 'profile'} onClick={() => setActivePage('profile')} />
      </nav>
    </div>
  );
}

function NotificationToast({ request, onClose, onAction }: { request: HelpRequest, onClose: () => void, onAction: () => void }) {
  return (
    <motion.div 
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 20, opacity: 1 }}
      exit={{ y: -100, opacity: 0 }}
      className="absolute top-0 left-4 right-4 z-[9999]"
    >
      <Card className="bg-red-600 text-white border-0 shadow-2xl p-4 flex items-center gap-4">
        <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
          <AlertTriangle className="w-6 h-6" />
        </div>
        <div className="flex-1" onClick={onAction}>
          <p className="text-xs font-bold uppercase tracking-widest opacity-80">Pantauan Keluarga</p>
          <p className="font-bold">{request.elderName} terdeteksi dalam bahaya!</p>
        </div>
        <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full">
          <XCircle className="w-5 h-5" />
        </button>
      </Card>
    </motion.div>
  );
}

// --- Sub-pages ---

function LoginPage({ onLogin }: { onLogin: () => void }) {
  return (
    <motion.div 
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="flex flex-col items-center justify-center min-h-screen px-8 bg-gradient-to-b from-primary-50 to-white"
    >
      <div className="w-24 h-24 bg-gradient-to-tr from-primary-500 via-primary-600 to-indigo-500 rounded-[2.25rem] flex items-center justify-center shadow-xl shadow-primary-200/50 mb-8 relative">
        <HeartHandshake className="w-13 h-13 text-white" />
        <div className="absolute -bottom-1 -right-1 bg-pink-500 text-white rounded-full p-1.5 shadow-md flex items-center justify-center border-4 border-white">
          <Smile className="w-4 h-4" />
        </div>
      </div>
      <h1 className="text-3xl font-display font-bold text-slate-900 mb-2">TemanJaga</h1>
      <p className="text-slate-500 text-center mb-12">Pendamping digital keluarga untuk internet yang lebih aman.</p>
      
      <Button onClick={onLogin} className="w-full" size="lg">
        <img src="https://www.google.com/favicon.ico" className="w-5 h-5 mr-2" alt="" />
        Masuk dengan Google
      </Button>
      
      <p className="mt-8 text-xs text-slate-400 text-center">
        Dengan masuk, Anda menyetujui Ketentuan Layanan dan Kebijakan Privasi kami.
      </p>
    </motion.div>
  );
}

function HomePage({ user, setActivePage }: { user: AppUser | null, setActivePage: (p: Page) => void }) {
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);
  const [completedItems, setCompletedItems] = useState<Record<string, boolean>>({});

  const toggleChecklist = (articleId: string, index: number) => {
    const key = `${articleId}-${index}`;
    setCompletedItems(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const handleShare = (article: Article) => {
    if (navigator.share) {
      navigator.share({
        title: article.title,
        text: `${article.title}\n\n${article.desc}\n\nSelengkapnya di Aplikasi TemanJaga.`,
        url: window.location.href
      }).catch(console.error);
    } else {
      navigator.clipboard.writeText(`${article.title}\n\n${article.desc}\n\nCek tips keamanan digital penting ini di aplikasi TemanJaga!`);
      alert("Teks tips singkat telah disalin ke papan klip! Tempelkan (paste) di WhatsApp grup keluarga Anda untuk saling menjaga.");
    }
  };

  // Feature prominent educational articles
  const dailyTips = [
    EDUCATION_ARTICLES[0], // Kurir Paket APK
    EDUCATION_ARTICLES[1], // WA Verifikasi 2 Langkah
    EDUCATION_ARTICLES[6], // Begal Rekening Telepon
  ];

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="p-8 space-y-8">
      <header className="flex justify-between items-center -mx-2">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-gradient-to-tr from-primary-500 to-indigo-500 rounded-2xl flex items-center justify-center shadow-lg shadow-primary-100 relative">
            <HeartHandshake className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-display font-black text-slate-900 leading-tight">TemanJaga</h1>
            <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.1em]">Pendamping Digital</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-right hidden sm:block">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Selamat Pagi,</p>
            <p className="text-base font-black text-slate-800">{user?.displayName?.split(' ')[0]}</p>
          </div>
          <button className="w-14 h-14 rounded-full border-2 border-white shadow-md ring-2 ring-primary-50 overflow-hidden bg-slate-50 flex items-center justify-center transition-transform active:scale-95" onClick={() => setActivePage('profile')}>
             {user?.photoURL ? (
                <img src={user.photoURL} className="w-full h-full object-cover" alt="" />
              ) : (
                <UserIcon className="w-6 h-6 text-primary-600" />
              )}
          </button>
        </div>
      </header>

      <Card className="bg-primary-600 text-white border-0 shadow-2xl shadow-primary-200 p-9 overflow-hidden relative group">
        <div className="absolute -top-10 -right-10 p-12 opacity-10 group-hover:scale-110 transition-transform duration-700">
           <ShieldCheck className="w-48 h-48" />
        </div>
        <div className="relative z-10 space-y-7">
          <div className="space-y-2">
            <h2 className="text-2xl font-display font-black tracking-tight leading-tight">Cek Pesan Mencurigakan</h2>
            <p className="text-primary-100 text-lg leading-relaxed opacity-95 max-w-[240px] font-medium">Punya pesan WA aneh? Biar AI kami periksa keamanannya.</p>
          </div>
          <Button 
            className="w-full bg-white text-primary-600 hover:bg-slate-50 border-0 py-5 rounded-[1.5rem]"
            onClick={() => setActivePage('check')}
          >
            Mulai Periksa
            <ArrowRight className="w-6 h-6 ml-1" />
          </Button>
        </div>
      </Card>

      <Card 
        className="flex items-center gap-5 p-6 bg-indigo-50 border-2 border-indigo-100/80 shadow-sm rounded-[1.5rem] cursor-pointer hover:bg-indigo-100/30 transition-all active:scale-[0.98]"
        onClick={() => setActivePage('digitalHelp')}
      >
        <div className="p-4 bg-white rounded-2xl shadow-sm text-indigo-600">
          <HelpCircle className="w-6 h-6" />
        </div>
        <div className="flex-1 text-left">
          <h4 className="font-black text-slate-800 text-base">Bantuan Digital</h4>
          <p className="text-xs text-slate-500 font-medium mt-0.5">Panduan langkah-demi-langkah penggunaan fitur gadget dan keamanan.</p>
        </div>
        <ChevronRight className="w-5 h-5 text-slate-400" />
      </Card>

      <section className="space-y-6">
        <div className="flex justify-between items-center">
          <h3 className="font-black text-xl text-slate-800">Tips Hari Ini</h3>
          <button className="text-primary-600 text-sm font-black uppercase tracking-wider" onClick={() => setActivePage('edu')}>
            Semua
          </button>
        </div>
        
        <div className="space-y-4">
          {dailyTips.map(art => (
            <TipCard 
              key={art.id}
              title={art.title}
              desc={art.desc}
              icon={art.emoji}
              onClick={() => setSelectedArticle(art)}
            />
          ))}
        </div>
      </section>

      {/* Modal Detail Edukasi */}
      <AnimatePresence>
        {selectedArticle && (
          <ArticleDetailModal
            article={selectedArticle}
            onClose={() => setSelectedArticle(null)}
            completedItems={completedItems}
            onToggleChecklist={toggleChecklist}
            onShare={handleShare}
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function HomeQuickAction({ icon, label, color, onClick }: { icon: React.ReactNode, label: string, color: string, onClick?: () => void }) {
  return (
    <Card className={cn("flex flex-col items-center gap-4 p-8 text-center shadow-sm border-2", color)} onClick={onClick}>
      <div className="p-4 bg-white rounded-2xl shadow-sm text-primary-600">{icon}</div>
      <span className="font-black text-slate-700 text-sm">{label}</span>
    </Card>
  );
}

function TipCard({ title, desc, icon, onClick }: { title: string, desc: string, icon: React.ReactNode, onClick?: () => void }) {
  return (
    <Card className="flex items-center gap-4 border-slate-100 cursor-pointer hover:border-indigo-100 hover:shadow-sm transition-all active:scale-[0.99] group text-left" onClick={onClick}>
      <div className="min-w-12 h-12 rounded-2xl bg-slate-50 flex items-center justify-center text-2xl flex-shrink-0">{icon}</div>
      <div className="flex-1">
        <h4 className="font-bold text-slate-800 text-sm group-hover:text-indigo-600 transition-colors leading-snug">{title}</h4>
        <p className="text-slate-500 text-xs mt-1 leading-normal">{desc}</p>
      </div>
      <ChevronRight className="w-4 h-4 text-slate-300 flex-shrink-0 group-hover:text-slate-500 transition-colors" />
    </Card>
  );
}

function CheckPage({ setActivePage, setAnalysisResult, user }: { setActivePage: (p: Page) => void, setAnalysisResult: (d: any) => void, user: AppUser | null }) {
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);

  const handleAnalyze = async () => {
    if (!inputText.trim()) return;
    setLoading(true);
    try {
      const result = await analyzeMessage(inputText);
      
      const checkResultId = crypto.randomUUID();
      const analysisData = {
        userId: auth.currentUser?.uid,
        input: inputText,
        inputType: 'text',
        status: result.status,
        summary: result.summary,
        analysis: result.analysis,
        timestamp: serverTimestamp()
      };
      
      const docRef = doc(db, 'checkResults', checkResultId);
      await setDoc(docRef, analysisData);
      
      setAnalysisResult({ ...result, originalInput: inputText });
      setActivePage('result');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'checkResults');
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);
    try {
      const reader = new FileReader();
      reader.onload = async (event) => {
        const base64Data = (event.target?.result as string).split(',')[1];
        const result = await analyzeMessage({
          mimeType: file.type,
          data: base64Data
        });
        
        const checkResultId = crypto.randomUUID();
        const analysisData = {
          userId: auth.currentUser?.uid,
          input: "[Gambar]",
          inputType: 'image',
          status: result.status,
          summary: result.summary,
          analysis: result.analysis,
          timestamp: serverTimestamp()
        };
        
        const docRef = doc(db, 'checkResults', checkResultId);
        await setDoc(docRef, analysisData);
        
        setAnalysisResult({ ...result, originalInput: "[Gambar]" });
        setActivePage('result');
      };
      reader.readAsDataURL(file);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'checkResults');
      setLoading(false);
    }
  };

  const toggleSpeech = () => {
    if (!('webkitSpeechRecognition' in window)) {
      alert("Maaf, HP/Browser Anda belum mendukung pengenalan suara otomatis.");
      return;
    }

    if (isRecording) {
      setIsRecording(false);
      return;
    }

    // @ts-ignore
    const recognition = new webkitSpeechRecognition();
    recognition.lang = 'id-ID';
    recognition.onstart = () => setIsRecording(true);
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setInputText(prev => prev + (prev ? " " : "") + transcript);
      setIsRecording(false);
    };
    recognition.onerror = () => setIsRecording(false);
    recognition.onend = () => setIsRecording(false);
    recognition.start();
  };

  return (
    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="p-6 space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" className="p-0 hover:bg-transparent" onClick={() => setActivePage('home')}>
          <ArrowRight className="w-6 h-6 rotate-180" />
        </Button>
        <h1 className="text-2xl font-display font-bold">Cek Pesan</h1>
      </div>

      <div className="space-y-4">
        <label className="block text-slate-800 font-bold ml-1 uppercase text-xs tracking-widest">Tempel pesan atau link:</label>
        <div className="relative group">
          <textarea 
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            className="w-full h-56 p-6 bg-slate-50 border-2 border-slate-100 rounded-[2rem] focus:border-primary-500 focus:bg-white focus:ring-0 transition-all resize-none text-slate-700 font-medium shadow-inner"
            placeholder="Salin teks pesan di sini... Contoh: 'Selamat! Anda menang hadiah 100 juta...'"
          />
          <button 
            onClick={toggleSpeech}
            className={cn(
              "absolute bottom-6 right-6 w-14 h-14 rounded-2xl flex items-center justify-center transition-all shadow-lg",
              isRecording ? "bg-red-500 text-white animate-pulse" : "bg-white text-primary-600 hover:bg-primary-50"
            )}
          >
            <Mic className="w-7 h-7" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <input type="file" id="file-upload" className="hidden" accept="image/*" onChange={handleFileUpload} />
        <label htmlFor="file-upload" className="flex flex-col items-center gap-4 p-8 bg-slate-50 border-2 border-dashed border-slate-200 rounded-[2rem] cursor-pointer hover:border-primary-400 hover:bg-primary-50 transition-all group">
          <Camera className="w-9 h-9 text-slate-300 group-hover:text-primary-400 transition-colors" />
          <span className="text-[11px] font-black uppercase text-slate-500 text-center tracking-wider">Periksa dari Gambar</span>
        </label>
        <div className="flex flex-col justify-center gap-2 p-2">
          <p className="text-xs text-slate-400 leading-relaxed italic">Atau kirim foto screenshot pesan yang Anda terima.</p>
        </div>
      </div>

      <Button 
        className="w-full" 
        size="lg" 
        onClick={handleAnalyze} 
        disabled={loading || !inputText.trim()}
      >
        {loading ? (
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
            Memeriksa...
          </div>
        ) : (
          <>
            <Search className="w-5 h-5" />
            Cek Sekarang
          </>
        )}
      </Button>
    </motion.div>
  );
}

function ResultPage({ data, setActivePage, user }: { data: any, setActivePage: (p: Page) => void, user: AppUser | null }) {
  const statusStyles = {
    safe: { icon: <ShieldCheck className="w-12 h-12" />, color: 'bg-green-500', text: 'Pesan Aman', bg: 'bg-green-50', font: 'text-green-700' },
    warning: { icon: <AlertTriangle className="w-12 h-12" />, color: 'bg-orange-500', text: 'Waspada', bg: 'bg-orange-50', font: 'text-orange-700' },
    danger: { icon: <AlertTriangle className="w-12 h-12" />, color: 'bg-red-500', text: 'Bahaya!', bg: 'bg-red-50', font: 'text-red-700' }
  };

  const style = statusStyles[data.status as keyof typeof statusStyles];

  return (
    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="p-6 space-y-6">
      <header className="flex flex-col items-center py-8">
        <div className={cn("w-24 h-24 rounded-[2.5rem] flex items-center justify-center text-white mb-4 shadow-xl", style.color)}>
          {style.icon}
        </div>
        <h1 className={cn("text-3xl font-display font-black", style.font)}>{style.text}</h1>
      </header>

      <Card className={cn("border-0 p-8", style.bg)}>
        <h3 className={cn("font-bold text-lg mb-2", style.font)}>{data.summary}</h3>
        <p className="text-slate-700 leading-relaxed">{data.analysis}</p>
      </Card>

      <section className="space-y-4">
        <h4 className="font-bold text-slate-800 flex items-center gap-2">
          <Bell className="w-5 h-5 text-primary-500" />
          Detail Temuan:
        </h4>
        <Card className="bg-slate-50 border-slate-100">
          <p className="text-slate-600 text-sm italic">"{data.reason}"</p>
        </Card>
      </section>

      <div className="flex gap-4">
        <Button variant="outline" className="flex-1" onClick={() => setActivePage('check')}>
          <History className="w-5 h-5" />
          Cek Lagi
        </Button>
        <Button className="flex-1" onClick={() => {
          if (navigator.share) {
            navigator.share({
              title: 'Hasil Cek TemanJaga',
              text: `TemanJaga menganalisis pesan ini sebagai: ${style.text}. ${data.summary}`,
              url: window.location.href,
            });
          } else {
            alert("Hasil disalin ke papan klip untuk dibagikan!");
          }
        }}>
          <Share2 className="w-5 h-5" />
          Bagikan Hasil
        </Button>
      </div>
    </motion.div>
  );
}

function SimplifyPage({ setActivePage, setSimplifiedRes }: { setActivePage: (p: Page) => void, setSimplifiedRes: (s: string) => void }) {
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);

  const handleSimplify = async () => {
    if (!text.trim()) return;
    setLoading(true);
    try {
      const res = await simplifyLanguage(text);
      // Remove double asterisks that AI often includes for bolding
      setResult(res.replace(/\*\*/g, ''));
    } catch (error) {
      console.error(error);
      alert("Gagal menyederhanakan bahasa.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="p-6 space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" className="p-0 hover:bg-transparent" onClick={() => setActivePage('home')}>
          <ArrowRight className="w-6 h-6 rotate-180" />
        </Button>
        <h1 className="text-2xl font-display font-bold">Bahasa Mudah</h1>
      </div>

      <p className="text-slate-500 text-sm font-medium leading-relaxed">
        Bingung dengan bahasa pesan yang sulit? Mari kami ubah jadi bahasa yang lebih gampang dimengerti.
      </p>

      <textarea 
        value={text}
        onChange={(e) => setText(e.target.value)}
        className="w-full h-40 p-5 bg-slate-50 border-2 border-slate-100 rounded-3xl focus:border-orange-500 focus:ring-0 transition-all resize-none text-slate-700 font-medium"
        placeholder="Tulis atau tempel teks yang sulit di sini..."
      />

      <Button 
        className="w-full" 
        size="lg" 
        onClick={handleSimplify}
        disabled={loading || !text.trim()}
      >
        {loading ? "Menyederhanakan..." : "Sederhanakan Sekarang"}
      </Button>

      {result && (
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="pt-2">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center">
              <Heart className="w-5 h-5 text-orange-600" />
            </div>
            <h3 className="font-bold text-slate-800 text-lg">Bahasa Mudahnya:</h3>
          </div>
          <Card className="bg-white border-2 border-orange-100 p-8 shadow-xl shadow-orange-50/50 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-2 h-full bg-orange-400" />
            <p className="text-slate-800 text-lg leading-relaxed font-medium">
              {result}
            </p>
          </Card>
        </motion.div>
      )}
    </motion.div>
  );
}

function EducationPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'Semua' | 'Penipuan' | 'Keamanan' | 'Tips'>('Semua');
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);
  
  // Track checklist completion inside modal session (keys: `${articleId}-${Index}`)
  const [completedItems, setCompletedItems] = useState<Record<string, boolean>>({});

  const toggleChecklist = (articleId: string, index: number) => {
    const key = `${articleId}-${index}`;
    setCompletedItems(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const getArticleProgress = (article: Article) => {
    const total = article.details.checklist.length;
    if (total === 0) return 0;
    const completed = article.details.checklist.filter((_, idx) => completedItems[`${article.id}-${idx}`]).length;
    return Math.round((completed / total) * 100);
  };

  const handleShare = (article: Article) => {
    if (navigator.share) {
      navigator.share({
        title: article.title,
        text: `${article.title}\n\n${article.desc}\n\nSelengkapnya di Aplikasi Pelindung Lansia.`,
        url: window.location.href
      }).catch(console.error);
    } else {
      // Fallback
      navigator.clipboard.writeText(`${article.title}\n\n${article.desc}\n\nCek tips keamanan digital penting ini di aplikasi Pelindung Lansia!`);
      alert("Teks tips singkat telah disalin ke papan klip! Tempelkan (paste) di WhatsApp grup keluarga Anda untuk saling menjaga.");
    }
  };

  // Filter articles based on query & category
  const filteredArticles = EDUCATION_ARTICLES.filter(article => {
    const matchesCategory = selectedCategory === 'Semua' || article.category === selectedCategory;
    const matchesSearch = article.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          article.desc.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          article.details.explanation.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-6 space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-display font-bold text-slate-900">Edukasi Digital</h1>
        <p className="text-slate-500 text-xs">Pahami ragam modus penipuan online terpopuler dan pelajari cara aman bersosial media bagi lansia mandiri.</p>
      </div>

      {/* Search & Categories Bar */}
      <div className="space-y-3">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input 
            type="text" 
            placeholder="Cari kata kunci (cth: APK, OTP, kurir)..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-11 pr-4 py-3 bg-slate-50 hover:bg-slate-100/80 focus:bg-white border-2 border-slate-100 focus:border-primary-500 rounded-2xl outline-none transition-all text-slate-700 placeholder-slate-400 text-sm"
          />
        </div>

        {/* Categories Carousel / Badges */}
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none flex-nowrap shrink-0">
          {(['Semua', 'Penipuan', 'Keamanan', 'Tips'] as const).map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={cn(
                "px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap active:scale-95 border",
                selectedCategory === cat 
                  ? "bg-slate-800 text-white border-slate-800 shadow-sm" 
                  : "bg-slate-50 text-slate-600 border-slate-100 hover:bg-slate-100"
              )}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Articles List */}
      {filteredArticles.length === 0 ? (
        <div className="text-center py-12 space-y-3">
          <div className="text-4xl">🔍</div>
          <p className="text-slate-400 text-sm">Tidak menemukan hasil untuk "{searchQuery}"</p>
          <button 
            onClick={() => { setSearchQuery(''); setSelectedCategory('Semua'); }}
            className="text-xs font-bold text-primary-600 hover:underline"
          >
            Tampilkan Semua Artikel
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredArticles.map(article => (
            <EduCard 
              key={article.id} 
              article={article} 
              onReadMore={() => setSelectedArticle(article)} 
            />
          ))}
        </div>
      )}

      {/* Modal Detail Edukasi */}
      <AnimatePresence>
        {selectedArticle && (
          <ArticleDetailModal
            article={selectedArticle}
            onClose={() => setSelectedArticle(null)}
            completedItems={completedItems}
            onToggleChecklist={toggleChecklist}
            onShare={handleShare}
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function EduCard({ article, onReadMore }: { article: Article, onReadMore: () => void }) {
  return (
    <Card className="space-y-3 shadow-md hover:shadow-lg transition-all border border-slate-100">
      <div className="flex justify-between items-start">
        <span className="text-3xl">{article.emoji}</span>
        <span className={cn("px-2.5 py-0.5 rounded-full text-[9px] font-extrabold uppercase tracking-widest", article.tagColor)}>{article.tag}</span>
      </div>
      <h3 className="font-bold text-slate-800 leading-snug text-base">{article.title}</h3>
      <p className="text-slate-500 text-xs leading-relaxed line-clamp-2">{article.desc}</p>
      <Button variant="ghost" size="sm" onClick={onReadMore} className="p-0 text-primary-600 hover:text-primary-700 hover:bg-transparent flex items-center gap-1 pt-1">
        Baca Selengkapnya
        <ChevronRight className="w-4 h-4" />
      </Button>
    </Card>
  );
}

interface HelpStep {
  title: string;
  desc: string;
}

interface HelpResponse {
  explanation: string;
  steps: HelpStep[];
  encouragement: string;
}

function DigitalHelpPage({ setActivePage }: { setActivePage: (p: Page) => void }) {
  const [queryText, setQueryText] = useState('');
  const [loading, setLoading] = useState(false);
  const [helpData, setHelpData] = useState<HelpResponse | null>(null);
  const [isRecording, setIsRecording] = useState(false);

  const toggleSpeech = () => {
    if (isRecording) {
      setIsRecording(false);
      return;
    }

    // @ts-ignore
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Maaf, pengetikan suara tidak didukung di peramban ini.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'id-ID';
    recognition.onstart = () => setIsRecording(true);
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setQueryText(prev => prev + (prev ? " " : "") + transcript);
      setIsRecording(false);
    };
    recognition.onerror = () => setIsRecording(false);
    recognition.onend = () => setIsRecording(false);
    recognition.start();
  };

  const sampleQuestions = [
    { text: "Buka Facebook & Upload Foto", icon: "📱" },
    { text: "Kirim Berkas lewat WhatsApp", icon: "💬" },
    { text: "Atur Kunci Keamanan HP", icon: "🔑" },
    { text: "Cara Nelpon Video di WhatsApp", icon: "📹" },
    { text: "Cara Hapus Aplikasi dari HP", icon: "🗑️" }
  ];

  const handleAsk = async (text: string) => {
    if (!text.trim()) return;
    setLoading(true);
    setHelpData(null);
    try {
      const response = await getDigitalHelp(text);
      setHelpData(response);
    } catch (error) {
      console.error(error);
      alert("Maaf, terjadi kesalahan saat menghubungi asisten Bantuan Digital Anda.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="p-6 space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" className="p-0 hover:bg-transparent" onClick={() => setActivePage('home')}>
          <ArrowRight className="w-6 h-6 rotate-180" />
        </Button>
        <h1 className="text-2xl font-display font-bold">Bantuan Digital</h1>
      </div>

      <p className="text-slate-500 text-sm font-medium leading-relaxed">
        Punya pertanyaan seputar cara menggunakan teknologi di ponsel atau internet? Tulis atau sebutkan di bawah ini, asisten ramah kami akan memberi panduan gampang bagi Anda!
      </p>

      <div className="space-y-3">
        <div className="relative group">
          <textarea 
            value={queryText}
            onChange={(e) => setQueryText(e.target.value)}
            className="w-full h-36 p-5 pr-16 bg-slate-50 border-2 border-slate-100 rounded-3xl focus:border-indigo-500 focus:bg-white focus:ring-0 transition-all resize-none text-slate-700 font-medium text-base shadow-inner"
            placeholder="Contoh: Bagaimana cara mengirim lokasi di WhatsApp?"
          />
          <button 
            type="button"
            onClick={toggleSpeech}
            className={cn(
              "absolute bottom-5 right-5 w-12 h-12 rounded-2xl flex items-center justify-center transition-all shadow-md select-none",
              isRecording ? "bg-red-500 text-white animate-pulse" : "bg-white text-indigo-600 hover:bg-slate-50 border border-slate-100"
            )}
            title="Bicara dengan suara"
          >
            <Mic className="w-5 h-5" />
          </button>
        </div>

        <Button 
          className="w-full bg-indigo-600 hover:bg-indigo-700 shadow-indigo-100" 
          size="lg" 
          onClick={() => handleAsk(queryText)}
          disabled={loading || !queryText.trim()}
        >
          {loading ? "Mempersiapkan Panduan Gampang..." : "Tanyakan Cara Gampang"}
        </Button>
      </div>

      {!helpData && !loading && (
        <section className="space-y-4">
          <h3 className="font-bold text-slate-800 text-sm uppercase tracking-wider">Pertanyaan Populer:</h3>
          <div className="grid grid-cols-1 gap-3">
            {sampleQuestions.map((q, idx) => (
              <button
                key={idx}
                onClick={() => {
                  setQueryText(q.text);
                  handleAsk(q.text);
                }}
                className="w-full text-left p-4 bg-white border border-slate-100 rounded-2xl flex items-center justify-between hover:bg-indigo-50/50 hover:border-indigo-200 transition-all active:scale-[0.99] select-none shadow-sm"
              >
                <div className="flex items-center gap-3 font-semibold text-slate-700 text-sm">
                  <span className="text-xl">{q.icon}</span>
                  <span>{q.text}</span>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-300" />
              </button>
            ))}
          </div>
        </section>
      )}

      {loading && (
        <div className="py-12 flex flex-col items-center justify-center gap-4">
          <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
          <div className="text-center px-4">
            <p className="font-bold text-slate-800 text-base">Asisten AI Sedang Menggubah Panduan...</p>
            <p className="text-slate-400 text-xs mt-1">Kami menyusun tahapan termudah untuk Anda.</p>
          </div>
        </div>
      )}

      {helpData && (
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="space-y-6 pt-2">
          <Card className="bg-white border-2 border-indigo-100 p-6 relative overflow-hidden shadow-xl shadow-indigo-50/50">
            <div className="absolute top-0 left-0 w-2 h-full bg-indigo-500" />
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600 shrink-0">
                <Lightbulb className="w-5 h-5 animate-pulse" />
              </div>
              <div>
                <h3 className="font-bold text-slate-800 text-base mb-1">Maksud Gampangnya:</h3>
                <p className="text-slate-600 text-sm leading-relaxed font-semibold">
                  {helpData.explanation}
                </p>
              </div>
            </div>
          </Card>

          <section className="space-y-4">
            <h4 className="font-bold text-slate-800 flex items-center gap-2 text-base">
              <Laptop className="w-5 h-5 text-indigo-500" />
              Langkah Penyelesaian Gampang:
            </h4>
            
            <div className="space-y-4">
              {helpData.steps.map((step, index) => (
                <motion.div 
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  key={index}
                >
                  <Card className="bg-slate-50/75 border-slate-100/80 p-5 flex gap-4 items-start relative select-none">
                    <div className="w-8 h-8 rounded-full bg-indigo-600 text-white font-black flex items-center justify-center text-sm shrink-0 shadow-md">
                      {index + 1}
                    </div>
                    <div className="space-y-1">
                      <h5 className="font-black text-slate-800 text-base leading-tight">
                        {step.title}
                      </h5>
                      <p className="text-slate-500 text-sm leading-relaxed font-medium">
                        {step.desc}
                      </p>
                    </div>
                  </Card>
                </motion.div>
              ))}
            </div>
          </section>

          <Card className="bg-indigo-50/50 border border-indigo-100/50 p-6 rounded-[2rem] flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 shrink-0">
              <Heart className="w-4 h-4 fill-indigo-600" />
            </div>
            <p className="text-indigo-800 text-sm font-semibold leading-relaxed">
              {helpData.encouragement}
            </p>
          </Card>

          <div className="flex gap-4">
            <Button variant="outline" className="flex-1 py-5 rounded-[1.5rem]" onClick={() => {
              setQueryText('');
              setHelpData(null);
            }}>
              Tanya Lagi
            </Button>
            <Button className="flex-1 py-5 rounded-[1.5rem] bg-indigo-600 hover:bg-indigo-700 shadow-indigo-100" onClick={() => {
              const fullText = `${helpData.explanation}\n\nLangkah-langkah:\n${helpData.steps.map((s, i) => `${i+1}. ${s.title}: ${s.desc}`).join('\n')}\n\n${helpData.encouragement}`;
              if (navigator.share) {
                navigator.share({
                  title: 'Panduan Bantuan Digital',
                  text: fullText,
                });
              } else {
                navigator.clipboard.writeText(fullText);
                alert("Panduan disalin! Siap dibagikan.");
              }
            }}>
              <Share2 className="w-5 h-5" />
              Bagikan Panduan
            </Button>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}

function ProfilePage({ user, onLogout }: { user: AppUser | null, onLogout: () => void }) {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-6 space-y-8">
      <header className="flex flex-col items-center py-6">
        <div className="w-24 h-24 bg-primary-100 rounded-[2.5rem] flex items-center justify-center mb-4 relative">
          {user?.photoURL ? (
            <img src={user.photoURL} className="w-full h-full rounded-[2.5rem] object-cover" alt="" />
          ) : (
            <UserIcon className="w-12 h-12 text-primary-600" />
          )}
          <button className="absolute bottom-0 right-0 w-8 h-8 bg-white border border-slate-100 rounded-xl shadow-sm flex items-center justify-center text-primary-600">
            <Plus className="w-4 h-4" />
          </button>
        </div>
        <h2 className="text-2xl font-display font-bold text-slate-900">{user?.displayName}</h2>
        <p className="text-slate-500 text-sm mb-2">{user?.email}</p>
        <div className="mt-2 inline-flex items-center gap-2 px-3 py-1 bg-primary-50 rounded-full text-xs font-bold text-primary-600">
          <ShieldCheck className="w-3 h-3" />
          Pendamping Teknologi Anda
        </div>
      </header>

      <nav className="space-y-4">
        <ProfileLink icon={<UserIcon />} label="Edit Profil" />
        <ProfileLink icon={<Bell />} label="Pengaturan Notifikasi" />
        <ProfileLink icon={<ShieldCheck />} label="Privasi & Keamanan" />
      </nav>

      <Button variant="danger" className="w-full mt-8" onClick={onLogout}>
        <LogOut className="w-5 h-5" />
        Keluar
      </Button>

      <p className="text-center text-[10px] text-slate-300 tracking-widest uppercase mt-8">Version 1.0.0 (MVP)</p>
    </motion.div>
  );
}

function ProfileLink({ icon, label }: { icon: React.ReactNode, label: string }) {
  return (
    <button className="w-full flex items-center justify-between p-4 rounded-2xl hover:bg-slate-50 transition-colors">
      <div className="flex items-center gap-4 text-slate-700">
        <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center text-slate-400">{icon}</div>
        <span className="font-semibold text-sm">{label}</span>
      </div>
      <ChevronRight className="w-5 h-5 text-slate-300" />
    </button>
  );
}



function SidebarNavButton({ icon, label, active, onClick }: { icon: React.ReactElement, label: string, active: boolean, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "w-full flex items-center gap-4 px-4 py-3 rounded-2xl transition-all duration-300 relative group text-left",
        active 
          ? "bg-slate-100 text-slate-900 font-bold shadow-sm" 
          : "text-slate-500 hover:text-slate-800 hover:bg-slate-50 transition-all"
      )}
    >
      <div className={cn(
        "transition-all duration-300",
        active ? "scale-105 text-primary-600" : "text-slate-400 group-hover:text-slate-600 group-hover:scale-105"
      )}>
        {React.cloneElement(icon as React.ReactElement<any>, { 
          strokeWidth: active ? 2.5 : 2
        })}
      </div>
      <span className="text-sm font-semibold tracking-wide">
        {label}
      </span>
      {active && (
        <motion.div 
          layoutId="sidebarActiveIndicator"
          className="absolute left-0 top-3 bottom-3 w-1 bg-primary-600 rounded-r-lg"
        />
      )}
    </button>
  );
}



function NavButton({ icon, label, active, onClick }: { icon: React.ReactElement, label: string, active: boolean, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "flex flex-col items-center gap-1.5 transition-all duration-300 relative group",
        active ? "text-primary-600" : "text-slate-400 hover:text-slate-600"
      )}
    >
      <div className={cn(
        "transition-all duration-300",
        active ? "scale-110" : "group-hover:scale-105"
      )}>
        {active 
          ? React.cloneElement(icon as React.ReactElement<any>, { strokeWidth: 2.5 }) 
          : React.cloneElement(icon as React.ReactElement<any>, { strokeWidth: 2 })}
      </div>
      <span className={cn(
        "text-[10px] font-black uppercase tracking-widest transition-all",
        active ? "opacity-100 translate-y-0" : "opacity-0 translate-y-1"
      )}>
        {label}
      </span>
      {active && (
        <motion.div 
          layoutId="activeTab"
          className="absolute -bottom-2 w-1 h-1 bg-primary-600 rounded-full"
        />
      )}
    </button>
  );
}

function ArticleDetailModal({ 
  article, 
  onClose,
  completedItems,
  onToggleChecklist,
  onShare
}: { 
  article: Article | null, 
  onClose: () => void,
  completedItems: Record<string, boolean>,
  onToggleChecklist: (articleId: string, index: number) => void,
  onShare: (article: Article) => void
}) {
  if (!article) return null;
  
  const total = article.details.checklist.length;
  const completed = article.details.checklist.filter((_, idx) => completedItems[`${article.id}-${idx}`]).length;
  const progress = total === 0 ? 0 : Math.round((completed / total) * 100);

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 text-left"
    >
      <div className="absolute inset-0" onClick={onClose} />
      
      <motion.div 
        initial={{ y: "105%" }}
        animate={{ y: 0 }}
        exit={{ y: "105%" }}
        transition={{ type: 'spring', damping: 28, stiffness: 240 }}
        className="relative w-full max-w-md bg-white rounded-t-[2.5rem] sm:rounded-[2.5rem] max-h-[85vh] sm:max-h-[80vh] flex flex-col shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="p-6 pb-3 border-b border-slate-100 flex justify-between items-start sticky top-0 bg-white z-10">
          <div className="space-y-1 pr-6 text-left">
            <span className={cn("px-3 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider", article.tagColor)}>
              {article.category} • {article.tag}
            </span>
            <h2 className="text-lg font-display font-bold text-slate-800 leading-snug flex items-center gap-1.5 pt-1.5 align-middle">
              <span className="text-2xl flex-shrink-0 mr-1.5">{article.emoji}</span> {article.title}
            </h2>
          </div>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-slate-100 rounded-full text-slate-400 hover:text-slate-600 transition-all active:scale-90"
          >
            <XCircle className="w-6 h-6" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 text-left">
          
          {/* 1. Penjelasan Sederhana */}
          <div className="space-y-2">
            <h3 className="font-bold text-primary-600 flex items-center gap-2 text-xs uppercase tracking-wider">
              <Info className="w-4 h-4" /> Apa Itu?
            </h3>
            <p className="text-slate-600 text-sm leading-relaxed font-normal">
              {article.details.explanation}
            </p>
          </div>

          {/* 2. Mengapa Ini Berbahaya */}
          <div className="p-5 bg-red-50 border-2 border-red-100/60 rounded-3xl space-y-2">
            <h3 className="font-bold text-red-700 flex items-center gap-2 text-xs uppercase tracking-wider">
              <AlertTriangle className="w-4 h-4 text-red-500" /> Mengapa Ini Sangat Berbahaya?
            </h3>
            <p className="text-red-900/90 text-sm leading-relaxed font-semibold">
              {article.details.whyDanger}
            </p>
          </div>

          {/* 3. Langkah Mencegah / Solusi */}
          <div className="space-y-4">
            <h3 className="font-bold text-primary-600 flex items-center gap-2 text-xs uppercase tracking-wider">
              <CheckCircle2 className="w-4 h-4" /> Langkah Menghindari (Solusi Gampang)
            </h3>
            <div className="space-y-3">
              {article.details.steps.map((step, index) => (
                <div key={index} className="flex gap-4 p-4 bg-slate-50 border border-slate-100/80 rounded-2xl">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-slate-700 text-white flex items-center justify-center font-black text-sm">
                    {index + 1}
                  </div>
                  <div className="space-y-1">
                    <h4 className="font-bold text-slate-800 text-sm">{step.title}</h4>
                    <p className="text-slate-500 text-xs leading-relaxed">{step.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 4. Interactive Checklist */}
          <div className="p-5 bg-orange-50/50 border-2 border-orange-100/80 rounded-3xl space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="font-black text-orange-950 text-xs uppercase tracking-wider flex items-center gap-2">
                💡 Checklist Keamanan Anda
              </h3>
              <span className="text-xs font-bold text-orange-700 bg-orange-100 border border-orange-200 px-2.5 py-0.5 rounded-full">
                Paham {progress}%
              </span>
            </div>

            {/* Progress Bar */}
            <div className="w-full bg-orange-100/50 h-1.5 rounded-full overflow-hidden">
              <div 
                className="bg-orange-500 h-full transition-all duration-300" 
                style={{ width: `${progress}%` }}
              />
            </div>

            <div className="space-y-3 pt-1">
              {article.details.checklist.map((item, index) => {
                const isChecked = completedItems[`${article.id}-${index}`] || false;
                return (
                  <div 
                    key={index} 
                    className="flex items-start gap-3 cursor-pointer select-none group py-1.5"
                    onClick={() => onToggleChecklist(article.id, index)}
                  >
                    <div className={cn(
                      "flex-shrink-0 w-5 h-5 rounded-md border flex items-center justify-center transition-all mt-0.5",
                      isChecked 
                        ? "bg-orange-500 border-orange-500 text-white" 
                        : "border-slate-300 group-hover:border-orange-400 bg-white"
                    )}>
                      {isChecked && (
                        <Check className="w-3.5 h-3.5 stroke-[3px]" />
                      )}
                    </div>
                    <span className={cn(
                      "text-xs leading-snug transition-all text-slate-700 font-medium",
                      isChecked && "text-slate-400 line-through font-normal"
                    )}>
                      {item}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

        </div>

        {/* Footer */}
        <div className="p-6 border-t border-slate-100 bg-white gap-3 flex">
          <Button 
            variant="outline" 
            onClick={onClose}
            className="flex-1 py-3"
            size="sm"
          >
            Tutup
          </Button>
          <Button 
            variant="primary" 
            onClick={() => onShare(article)}
            className="flex-1 py-3 bg-slate-800 hover:bg-slate-950 border-none text-white flex items-center justify-center gap-2 shadow-sm"
            size="sm"
          >
            <Share2 className="w-4 h-4" />
            Bagikan Tips
          </Button>
        </div>

      </motion.div>
    </motion.div>
  );
}


