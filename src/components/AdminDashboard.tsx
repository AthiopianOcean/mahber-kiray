/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Booking, Machinery, User } from '../types';
import { BOOKING_STATUS, MACHINERY_TYPES } from '../constants';
import { db, OperationType, handleFirestoreError } from '../firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { ShieldCheck, CheckCircle2, AlertCircle, TrendingUp, Users, Tractor, CreditCard } from 'lucide-react';

interface AdminDashboardProps {
  bookings: Booking[];
  machinery: Machinery[];
  users: User[];
}

export default function AdminDashboard({ bookings, machinery, users }: AdminDashboardProps) {
  const updateStatus = async (id: string, status: Booking['status']) => {
    try {
      await updateDoc(doc(db, 'bookings', id), { status });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `bookings/${id}`);
    }
  };

  const getStats = () => {
    const revenue = bookings.reduce((acc, b) => {
      const machine = machinery.find(m => m.id === b.machineryId);
      return acc + (machine?.price || 0);
    }, 0);
    return {
      totalBookings: bookings.length,
      activeMachinery: machinery.length,
      pendingPayments: bookings.filter(b => b.status === 'payment_submitted').length,
      totalRevenue: revenue
    };
  };

  const stats = getStats();

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex items-center space-x-3 mb-10">
        <ShieldCheck className="text-orange-600 shrink-0" size={32} />
        <h1 className="text-2xl md:text-3xl font-bold">አስተዳዳሪ ዳሽቦርድ (Admin Dashboard)</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="text-slate-400 text-[10px] font-bold mb-1 uppercase tracking-widest">ጠቅላላ ትዕዛዞች</div>
          <div className="text-3xl font-bold flex items-baseline text-slate-800">
            {stats.totalBookings}
            <TrendingUp size={16} className="ml-2 text-green-500" />
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="text-slate-400 text-[10px] font-bold mb-1 uppercase tracking-widest">ለኪራይ የቀረቡ</div>
          <div className="text-3xl font-bold flex items-baseline text-slate-800">
            {stats.activeMachinery}
            <Tractor size={16} className="ml-2 text-blue-500" />
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="text-slate-400 text-[10px] font-bold mb-1 uppercase tracking-widest">ያልተረጋገጡ ክፍያዎች</div>
          <div className="text-3xl font-bold flex items-baseline text-amber-600">
            {stats.pendingPayments}
            <AlertCircle size={16} className="ml-2 text-amber-500" />
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="text-slate-400 text-[10px] font-bold mb-1 uppercase tracking-widest">ጠቅላላ ገቢ (ብር)</div>
          <div className="text-3xl font-bold text-slate-800">
            {stats.totalRevenue.toLocaleString()}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
          <h2 className="text-lg font-bold text-slate-800">የቅርብ ጊዜ የኪራይ ዝርዝሮች (Recent Transactions)</h2>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-100 text-slate-500 text-[11px] font-bold uppercase tracking-widest border-b border-slate-200">
                <th className="px-8 py-4">የማሽኑ አይነት</th>
                <th className="px-8 py-4">ገበሬ (Farmer)</th>
                <th className="px-8 py-4">ባለቤት (Owner)</th>
                <th className="px-8 py-4">ቀን</th>
                <th className="px-8 py-4">አገልግሎት ማረጋገጫ</th>
                <th className="px-8 py-4">ሁኔታ (Status)</th>
                <th className="px-8 py-4">ተግባር (Action)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {bookings.sort((a,b) => b.createdAt.localeCompare(a.createdAt)).map(b => {
                const m = machinery.find(x => x.id === b.machineryId);
                const owner = users.find(u => u.id === b.ownerId);
                const farmer = users.find(u => u.id === b.farmerId);
                return (
                  <tr key={b.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-8 py-5 font-bold text-slate-700">{m ? MACHINERY_TYPES[m.type] : 'N/A'}</td>
                    <td className="px-8 py-5">
                      <div className="flex flex-col">
                        <span className="font-bold text-slate-700">{b.farmerName || farmer?.name || 'N/A'}</span>
                        <span className="font-mono text-[10px] text-slate-400">{b.farmerPhone || farmer?.phone || 'N/A'}</span>
                      </div>
                    </td>
                    <td className="px-8 py-5">
                      <div className="flex flex-col">
                        <span className="font-bold text-slate-700">{b.ownerName || owner?.name || 'N/A'}</span>
                        <span className="font-mono text-[10px] text-slate-400">{b.ownerPhone || owner?.phone || 'N/A'}</span>
                      </div>
                    </td>
                    <td className="px-8 py-5 text-slate-500 text-sm">{b.date}</td>
                    <td className="px-8 py-5">
                       {b.farmerConfirmed ? (
                         <span className="flex items-center gap-1 text-green-600 text-xs font-bold">
                           <CheckCircle2 size={12} /> ገበሬው አረጋግጧል
                         </span>
                       ) : (
                         <span className="text-slate-300 text-xs font-bold italic">አልተረጋገጠም</span>
                       )}
                    </td>
                    <td className="px-8 py-5">
                      <span className={`px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-tight ${
                        b.status === 'completed' ? 'bg-green-100 text-green-700' :
                        b.status === 'confirmed' ? 'bg-blue-100 text-blue-700' :
                        'bg-amber-100 text-amber-700'
                      }`}>
                        {BOOKING_STATUS[b.status]}
                      </span>
                    </td>
                    <td className="px-8 py-5">
                      {b.status === 'requested' && (
                        <button 
                          onClick={() => updateStatus(b.id, 'awaiting_payment')}
                          className="bg-orange-600 text-white px-4 py-2 rounded-lg text-xs font-bold hover:bg-orange-700 transition-colors shadow-sm"
                        >
                          አፅድቅ (Approve & Request Payment)
                        </button>
                      )}
                      {b.status === 'payment_submitted' && (
                        <button 
                          onClick={() => updateStatus(b.id, 'confirmed')}
                          className="bg-blue-600 text-white px-4 py-2 rounded-lg text-xs font-bold hover:bg-blue-700 transition-colors shadow-sm"
                        >
                          ክፍያ አረጋግጥ (Confirm Payment)
                        </button>
                      )}
                      {b.status === 'confirmed' && (
                        <span className="text-blue-600 text-xs font-bold italic">ስራው እንዲጀመር ይጠበቃል</span>
                      )}
                      {b.status === 'in_progress' && (
                        <span className="text-orange-600 text-xs font-bold italic">በስራ ላይ (In Progress)</span>
                      )}
                      {b.status === 'completed' && (
                        <div className="flex flex-col gap-1">
                          <span className="text-green-600 font-bold text-xs">ተጠናቋል (Completed)</span>
                          <span className="text-[9px] text-slate-400">ገንዘቡ ለባለቤቱ ተልኳል</span>
                        </div>
                      )}
                      
                      {(b.status === 'completed' || b.status === 'in_progress' || b.status === 'confirmed') && (
                        <div className="mt-4 p-3 bg-blue-50 rounded-xl border border-blue-100">
                           <p className="text-[9px] font-black text-blue-600 uppercase tracking-widest mb-1">የባለቤት ባንክ ሂሳብ</p>
                           <p className="text-[10px] font-bold text-slate-700">{owner?.bankName || b.ownerBankName || 'አልተመዘገበም'}</p>
                           <p className="text-[11px] font-black text-slate-900 font-mono">{owner?.bankAccount || b.ownerBankAccount || '----'}</p>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
