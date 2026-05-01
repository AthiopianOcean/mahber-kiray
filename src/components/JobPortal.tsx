/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { db, OperationType, handleFirestoreError } from '../firebase';
import { collection, addDoc } from 'firebase/firestore';
import { Briefcase, Send, CheckCircle } from 'lucide-react';
import { LOCATIONS } from '../constants';

export default function JobPortal() {
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({
    name: '',
    phone: '',
    location: Object.values(LOCATIONS)[0][0],
    experience: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addDoc(collection(db, 'job_applications'), {
        ...form,
        createdAt: new Date().toISOString()
      });
      setSubmitted(true);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'job_applications');
    }
  };

  if (submitted) {
    return (
      <div className="max-w-md mx-auto bg-white p-12 rounded-3xl shadow-sm border border-orange-100 text-center">
        <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle size={40} />
        </div>
        <h2 className="text-2xl font-bold mb-2">ተልኳል!</h2>
        <p className="text-gray-500">ማመልከቻዎ ደርሶናል። በአጭር ጊዜ ውስጥ እናገኝዎታለን።</p>
        <button 
          onClick={() => setSubmitted(false)}
          className="mt-8 text-orange-600 font-bold underline"
        >
          ሌላ ማመልከቻ ላክ
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex items-center space-x-3 mb-8">
        <Briefcase className="text-orange-600" size={32} />
        <h1 className="text-3xl font-bold">የስራ ዕድል (Jobs)</h1>
      </div>
      
      <div className="bg-white p-6 md:p-10 rounded-3xl shadow-sm border border-gray-100">
        <h2 className="text-xl font-bold mb-2">የማሽን ኦፕሬተርነት ማመልከቻ</h2>
        <p className="text-gray-500 mb-8 font-medium">የማሽን መንዳት ችሎታ እና ልምድ ካለዎት እዚህ ያመልክቱ።</p>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">ሙሉ ስም</label>
              <input 
                required
                type="text"
                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-orange-500 outline-none"
                value={form.name}
                onChange={e => setForm({...form, name: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">ስልክ ቁጥር</label>
              <input 
                required
                type="tel"
                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-orange-500 outline-none"
                value={form.phone}
                onChange={e => setForm({...form, phone: e.target.value})}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">የሚሰሩበት ቦታ</label>
            <select 
              className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-orange-500 outline-none"
              value={form.location}
              onChange={e => setForm({...form, location: e.target.value})}
            >
              {Object.entries(LOCATIONS).map(([region, cities]) => (
                <optgroup key={region} label={region}>
                  {cities.map(city => <option key={city} value={city}>{city}</option>)}
                </optgroup>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">የስራ ልምድ (Experience)</label>
            <textarea 
              required
              rows={4}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-orange-500 outline-none"
              placeholder="ያለዎትን የማሽን መንዳት ልምድ በዝርዝር ይግለጹ..."
              value={form.experience}
              onChange={e => setForm({...form, experience: e.target.value})}
            />
          </div>

          <button 
            type="submit"
            className="w-full bg-orange-600 text-white py-4 rounded-xl font-bold text-lg hover:bg-orange-700 transition-all flex items-center justify-center space-x-2 shadow-lg"
          >
            <Send size={20} />
            <span>አመልክት (Apply)</span>
          </button>
        </form>
      </div>
    </div>
  );
}
