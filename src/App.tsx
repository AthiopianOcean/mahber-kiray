/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  collection, 
  query, 
  where, 
  getDocs, 
  setDoc, 
  doc, 
  getDoc,
  onSnapshot, 
  addDoc, 
  updateDoc,
  deleteDoc
} from 'firebase/firestore';
import { onAuthStateChanged, signOut, GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { db, auth } from './firebase';
import { toEthiopian } from 'ethiopian-date';
import { User, Machinery, Booking, Role } from './types';
import { ADMIN_EMAIL, MACHINERY_TYPES, ROLES, ADS } from './constants';
import Sidebar from './components/Sidebar';
import Marketplace from './components/Marketplace';
import UserPortal from './components/UserPortal';
import AdminDashboard from './components/AdminDashboard';
import JobPortal from './components/JobPortal';
import WeatherView from './components/WeatherView';
import Login from './components/Login';
import { Loader2, LogOut, Menu, Tractor } from 'lucide-react';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('marketplace');
  const [machinery, setMachinery] = useState<Machinery[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Session Handlers
  const saveSession = (userData: User) => {
    localStorage.setItem('mk_session', JSON.stringify(userData));
    setUser(userData);
  };

  const clearSession = () => {
    localStorage.removeItem('mk_session');
    signOut(auth);
    setUser(null);
  };

  useEffect(() => {
    // 1. Initial Load: Check Local Storage for Simple Session
    const saved = localStorage.getItem('mk_session');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setUser(parsed);
      } catch (e) {
        localStorage.removeItem('mk_session');
      }
    }

    // 2. Auth Listener (for Google Admins)
    const unsubAuth = onAuthStateChanged(auth, async (authUser) => {
      if (authUser && (authUser.email === ADMIN_EMAIL || authUser.email === 'tsadkanemaryam1@gmail.com')) {
        const adminData: User = {
          id: authUser.uid,
          name: authUser.displayName || 'አስተዳዳሪ',
          phone: '0000000000',
          role: 'admin',
          createdAt: new Date().toISOString()
        };
        await setDoc(doc(db, 'users', authUser.uid), adminData, { merge: true });
        saveSession(adminData);
      }
      setLoading(false);
    });

    // 3. Current User Firestore Listener
    let unsubUserDoc = () => {};
    const savedLocal = localStorage.getItem('mk_session');
    if (savedLocal) {
      const parsed = JSON.parse(savedLocal);
      unsubUserDoc = onSnapshot(doc(db, 'users', parsed.id), (doc) => {
        if (doc.exists()) {
          const userData = { id: doc.id, ...doc.data() } as User;
          setUser(userData);
          localStorage.setItem('mk_session', JSON.stringify(userData));
        }
      });
    } else {
      setLoading(false);
    }

    return () => {
      unsubAuth();
      unsubUserDoc();
    };
  }, []);

  // Data Listeners
  useEffect(() => {
    if (!user) return;

    const unsubM = onSnapshot(collection(db, 'machinery'), (snapshot) => {
      setMachinery(snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Machinery)));
    });

    let unsubU = () => {};
    if (user.role === 'admin') {
      unsubU = onSnapshot(collection(db, 'users'), (snapshot) => {
        setUsers(snapshot.docs.map(d => ({ id: d.id, ...d.data() } as User)));
      });
    }

    let qB;
    if (user.role === 'admin') {
      qB = collection(db, 'bookings');
    } else if (user.role === 'owner') {
      qB = query(collection(db, 'bookings'), where('ownerId', '==', user.id));
    } else {
      qB = query(collection(db, 'bookings'), where('farmerId', '==', user.id));
    }

    const unsubB = onSnapshot(qB, (snapshot) => {
      setBookings(snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Booking)));
    });

    return () => { unsubM(); unsubB(); };
  }, [user]);

  const handleLogin = async (name: string, phone: string, role: Role) => {
    setLoading(true);
    try {
      const uid = `user_${phone.replace(/\D/g, '')}`;
      const userSnap = await getDoc(doc(db, 'users', uid));
      let userData: User;
      
      if (userSnap.exists()) {
        userData = userSnap.data() as User;
      } else {
        userData = { id: uid, name, phone, role, createdAt: new Date().toISOString() };
        await setDoc(doc(db, 'users', uid), userData);
      }
      saveSession(userData);
    } catch (e) {
      console.error("Login Error:", e);
    } finally {
      setLoading(false);
    }
  };

  const handleAdminLogin = async () => {
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
    } catch (e) {
      console.error("Admin Login Error:", e);
    }
  };

  if (loading) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="animate-spin text-blue-600" size={48} />
      </div>
    );
  }

  if (!user) {
    return <Login onLogin={handleLogin} onAdminLogin={handleAdminLogin} />;
  }

  const [ey, em, ed] = toEthiopian(new Date().getFullYear(), new Date().getMonth() + 1, new Date().getDate());
  const amMonths = ['', 'መስከረም', 'ጥቅምት', 'ህዳር', 'ታህሳስ', 'ጥር', 'የካቲት', 'መጋቢት', 'ሚያዝያ', 'ግንቦት', 'ሰኔ', 'ሀምሌ', 'ነሐሴ', 'ጳጉሜ'];
  const etDate = `${amMonths[em]} ${ed}፣ ${ey} ዓ.ም`;

  return (
    <div className="flex bg-slate-50 min-h-screen">
      {/* Mobile top bar */}
      <div className="md:hidden fixed top-0 left-0 right-0 h-16 bg-white border-b border-slate-100 px-4 flex items-center justify-between z-40">
        <h1 className="text-xl font-bold text-blue-600 tracking-tight">ማህበር ኪራይ</h1>
        <button 
          onClick={() => setIsMobileMenuOpen(true)}
          className="p-2 text-slate-500 hover:bg-slate-50 rounded-lg transition-colors"
        >
          <Menu size={24} />
        </button>
      </div>

      <Sidebar 
        user={user} 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        logout={clearSession} 
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
      />
      
      <main className="flex-1 md:ml-64 p-4 md:p-10 pt-20 md:pt-10">
        <header className="flex flex-col md:flex-row justify-between items-start gap-4 mb-10">
          <div>
            <h2 className="text-xl md:text-2xl font-bold text-slate-800 tracking-tight">ሰላም፣ {user.name}</h2>
            <div className="flex items-center gap-2 mt-1">
              <p className="text-slate-500 font-medium text-xs md:text-sm tracking-tight">ዛሬ {new Date().toLocaleDateString('am-ET', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
              <span className="text-slate-300">|</span>
              <p className="text-blue-600 font-bold text-xs md:text-sm tracking-tight">{etDate}</p>
            </div>
          </div>
          <div className="flex items-center md:items-end gap-3 md:flex-col w-full md:w-auto justify-between md:justify-start">
             <div className="bg-white border border-slate-200 rounded-xl flex items-center gap-2 md:gap-3 py-1.5 md:py-2 px-3 md:px-4 shadow-sm">
                <div className="w-6 h-6 md:w-8 md:h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-[8px] md:text-[10px]">
                  {user.name[0]}
                </div>
                <span className="font-bold text-[10px] text-slate-600 uppercase tracking-wider">{ROLES[user.role as keyof typeof ROLES]}</span>
             </div>
             <button 
               onClick={clearSession}
               className="flex items-center gap-2 text-slate-400 hover:text-red-500 transition-colors text-[10px] font-bold uppercase tracking-widest px-2"
             >
               <LogOut size={12} />
               ውጣ
             </button>
          </div>
        </header>

        {activeTab === 'marketplace' && <Marketplace machinery={machinery} user={user} onBook={(m, date) => {
          const b: Booking = { 
            id: '', // Will be set by Firestore or we use addDoc
            machineryId: m.id, 
            farmerId: user.id, 
            farmerName: user.name,
            farmerPhone: user.phone,
            ownerId: m.ownerId, 
            ownerName: m.ownerName || 'N/A',
            ownerPhone: m.ownerPhone || 'N/A',
            ownerBankName: '', // These will be filled by admin or fetched from owner profile
            ownerBankAccount: '',
            date, 
            status: 'requested', 
            farmerConfirmed: false, 
            ownerConfirmed: false, 
            createdAt: new Date().toISOString() 
          };
          addDoc(collection(db, 'bookings'), b);
          setActiveTab('my-bookings');
        }} onAddMachinery={(m) => {
          addDoc(collection(db, 'machinery'), { ...m, rating: 0, ratingCount: 0 });
        }} />}

        {activeTab === 'my-machinery' && user.role === 'owner' && <UserPortal user={user} bookings={bookings} machinery={machinery} view="machinery" onDeleteMachinery={async (id) => {
          if (confirm('እርግጠኛ ነዎት ማሽኑን መሰረዝ ይፈልጋሉ?')) {
            await deleteDoc(doc(db, 'machinery', id));
          }
        }} />}

        {activeTab === 'my-bookings' && <UserPortal user={user} bookings={bookings} machinery={machinery} view="bookings" onDeleteMachinery={async (id) => {
          if (confirm('እርግጠኛ ነዎት ማሽኑን መሰረዝ ይፈልጋሉ?')) {
            await deleteDoc(doc(db, 'machinery', id));
          }
        }} />}
        {activeTab === 'admin-dashboard' && user.role === 'admin' && <AdminDashboard bookings={bookings} machinery={machinery} users={users} />}
        {activeTab === 'jobs' && <JobPortal />}
        {activeTab === 'weather' && <WeatherView />}
        {activeTab === 'about' && (
          <div className="max-w-2xl mx-auto bg-white p-12 rounded-3xl shadow-sm border border-slate-100">
            <h1 className="text-4xl font-bold text-blue-600 mb-6 tracking-tighter">ማህበር ኪራይ</h1>
            <p className="text-slate-600 text-lg leading-relaxed mb-8">
              ማህበር ኪራይ የኢትዮጵያ ገበሬዎች የዘመናዊ እርሻ ማሽኖችን በቀላሉ የሚያገኙበት እና የማሽን ባለቤቶች ደግሞ ማሽኖቻቸውን በማከራየት ገቢ የሚያገኙበት ዲጂታል ገበያ ነው።
            </p>
            <div className="bg-orange-50 p-6 rounded-xl border border-orange-100">
               <h3 className="font-bold text-orange-800 mb-2 uppercase text-[10px] tracking-widest">ማስታወቂያ (Ads)</h3>
               <p className="text-orange-900 text-sm font-medium">{ADS.text}</p>
               <span className="inline-block mt-3 bg-orange-600 text-white px-3 py-1 rounded-lg text-[10px] font-bold shadow-sm">Hotline: 8614</span>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
