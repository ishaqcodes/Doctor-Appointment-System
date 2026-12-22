import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';

export const SPECIALIZATIONS = [
    "General Physician", "Cardiologist", "Dentist",
    "Dermatologist", "Neurologist", "Orthopedic", "Pediatrician"
];

const Auth = () => {
    const [isLogin, setIsLogin] = useState(true);
    const [formData, setFormData] = useState({
        name: '', email: '', password: '', role: 'PATIENT',
        specialization: 'General Physician', consultationFee: '', clinicAddress: '', qualification: ''
    });
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        const endpoint = isLogin ? 'login' : 'register';
        const loading = toast.loading(isLogin ? "Authenticating..." : "Creating account...");

        try {
            const res = await axios.post(`http://localhost:8080/api/users/${endpoint}`, formData);
            if (isLogin) {
                localStorage.setItem("user", JSON.stringify(res.data));
                toast.success(`Welcome to HealthSync, ${res.data.name}!`, { id: loading });
                navigate(res.data.role === 'DOCTOR' ? '/doctor-dashboard' : '/patient-dashboard');
            } else {
                toast.success("Account Created! You can now login.", { id: loading });
                setIsLogin(true);
            }
        } catch (err) {
            toast.error("Invalid credentials or server error.", { id: loading });
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#F4F7FF] to-[#E0E7FF] p-6">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="w-full max-w-md">
                <div className="bg-white p-10 rounded-[3rem] shadow-2xl border border-white">
                    <div className="text-center mb-8">
                        <div className="w-16 h-16 bg-indigo-600 rounded-2xl mx-auto flex items-center justify-center text-white text-3xl font-black italic shadow-lg shadow-indigo-200 mb-4">H</div>
                        <h1 className="text-3xl font-black text-slate-800 tracking-tight">HEALTHSYNC</h1>
                        <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mt-1">Smart Healthcare</p>
                    </div>

                    <div className="flex bg-slate-50 p-1.5 rounded-2xl mb-8 border">
                        <button onClick={() => setIsLogin(true)} className={`flex-1 py-3 rounded-xl text-[11px] font-black uppercase transition-all ${isLogin ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400'}`}>Sign In</button>
                        <button onClick={() => setIsLogin(false)} className={`flex-1 py-3 rounded-xl text-[11px] font-black uppercase transition-all ${!isLogin ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400'}`}>Register</button>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        {!isLogin && (
                            <input type="text" placeholder="Full Name" required className="w-full p-4 bg-slate-50 border-2 border-transparent focus:border-indigo-500 rounded-2xl outline-none font-bold transition-all"
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
                        )}
                        <input type="email" placeholder="Email Address" required className="w-full p-4 bg-slate-50 border-2 border-transparent focus:border-indigo-500 rounded-2xl outline-none font-bold transition-all"
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })} />
                        <input type="password" placeholder="Password" required className="w-full p-4 bg-slate-50 border-2 border-transparent focus:border-indigo-500 rounded-2xl outline-none font-bold transition-all"
                            onChange={(e) => setFormData({ ...formData, password: e.target.value })} />

                        {!isLogin && (
                            <>
                                <select className="w-full p-4 bg-slate-50 border-2 border-transparent focus:border-indigo-500 rounded-2xl outline-none font-black text-xs uppercase text-slate-600 transition-all"
                                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}>
                                    <option value="PATIENT">I am a Patient</option>
                                    <option value="DOCTOR">I am a Doctor</option>
                                </select>

                                <AnimatePresence>
                                    {formData.role === 'DOCTOR' && (
                                        <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} className="space-y-4 pt-4 border-t border-slate-100 overflow-hidden">
                                            <select className="w-full p-4 bg-indigo-50 border-2 border-indigo-100 text-indigo-700 rounded-2xl text-xs font-black outline-none"
                                                onChange={(e) => setFormData({ ...formData, specialization: e.target.value })}>
                                                {SPECIALIZATIONS.map(s => <option key={s} value={s}>{s}</option>)}
                                            </select>
                                            <div className="grid grid-cols-2 gap-3">
                                                <input type="number" placeholder="Consultation Fee (₹)" required className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-xs font-bold outline-none focus:border-indigo-500" onChange={(e) => setFormData({ ...formData, consultationFee: e.target.value })} />
                                                <input type="text" placeholder="Degree (e.g. MBBS)" required className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-xs font-bold outline-none focus:border-indigo-500" onChange={(e) => setFormData({ ...formData, qualification: e.target.value })} />
                                            </div>
                                            <textarea placeholder="Full Clinic Address" required className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-xs font-bold outline-none focus:border-indigo-500 resize-none h-24" onChange={(e) => setFormData({ ...formData, clinicAddress: e.target.value })} />
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </>
                        )}

                        <button type="submit" className="w-full bg-slate-900 text-white p-5 rounded-2xl font-black uppercase tracking-widest shadow-xl shadow-slate-300 hover:bg-indigo-600 transition-all mt-4">
                            {isLogin ? 'Secure Login' : 'Create Profile'}
                        </button>
                    </form>
                </div>
            </motion.div>
        </div>
    );
};

export default Auth;