import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { SPECIALIZATIONS } from './Auth'; // Importing for profile update

const DoctorDashboard = () => {
    const [appointments, setAppointments] = useState([]);
    const [view, setView] = useState('queue'); // 'queue' or 'profile'
    const [selectedApp, setSelectedApp] = useState(null);
    const [rx, setRx] = useState({ medicines: '', advice: '' });
    const [profile, setProfile] = useState({ specialization: '', consultationFee: '', clinicAddress: '', qualification: '' });

    const user = JSON.parse(localStorage.getItem("user"));
    const navigate = useNavigate();

    useEffect(() => { fetchInitialData(); }, []);

    const fetchInitialData = async () => {
        try {
            const docRes = await axios.get(`http://localhost:8080/api/doctors/user/${user.id}`);
            if (docRes.data) {
                setProfile(docRes.data);
                const appRes = await axios.get(`http://localhost:8080/api/appointments/doctor/${docRes.data.id}`);
                setAppointments(appRes.data || []);
            }
        } catch (e) { console.log("New Doctor, update profile first."); }
    };

    const handleUpdateProfile = async (e) => {
        e.preventDefault();
        const loading = toast.loading("Saving Profile...");
        try {
            await axios.post("http://localhost:8080/api/doctors/update", { ...profile, user: { id: user.id } });
            toast.success("Profile Updated! You are now visible to patients.", { id: loading });
            setView('queue');
        } catch (e) { toast.error("Update failed", { id: loading }); }
    };

    const updateStatus = async (id, status) => {
        await axios.put(`http://localhost:8080/api/appointments/update/${id}?status=${status}`);
        toast.success(`Patient request ${status}`);
        fetchInitialData();
    };

    const submitPrescription = async (e) => {
        e.preventDefault();
        const loading = toast.loading("Sending Prescription...");
        try {
            await axios.post("http://localhost:8080/api/prescriptions/add", {
                appointment: { id: selectedApp.id }, medicines: rx.medicines,
                advice: rx.advice, dateGenerated: new Date().toLocaleDateString()
            });
            await axios.put(`http://localhost:8080/api/appointments/update/${selectedApp.id}?status=COMPLETED`);
            toast.success("Prescription Sent Successfully!", { id: loading });
            setSelectedApp(null);
            fetchInitialData();
        } catch (e) { toast.error("Error sending Rx", { id: loading }); }
    };

    // Calculate Stats
    const pendingCount = appointments.filter(a => a.status === 'PENDING').length;
    const completedCount = appointments.filter(a => a.status === 'COMPLETED').length;

    return (
        <div className="min-h-screen bg-[#FDFDFF]">
            {/* Topbar */}
            <header className="p-6 bg-white border-b flex justify-between items-center sticky top-0 z-40 shadow-sm">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-slate-900 rounded-xl flex items-center justify-center text-white font-black italic">D</div>
                    <h1 className="text-xl font-black italic uppercase hidden md:block">Doctor Portal</h1>
                </div>
                <div className="flex items-center gap-2 md:gap-4 bg-slate-50 p-1.5 rounded-2xl border">
                    <button onClick={() => setView('queue')} className={`px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${view === 'queue' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400'}`}>Queue</button>
                    <button onClick={() => setView('profile')} className={`px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${view === 'profile' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400'}`}>Profile</button>
                    <div className="w-[1px] h-6 bg-slate-200 mx-1"></div>
                    <button onClick={() => { localStorage.clear(); navigate('/'); }} className="text-rose-500 font-black text-[10px] uppercase px-4 hover:scale-105 transition-all">Logout</button>
                </div>
            </header>

            <main className="max-w-6xl mx-auto p-8">
                {view === 'queue' ? (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                        {/* Stats Section */}
                        <div className="grid grid-cols-3 gap-6 mb-10">
                            <div className="bg-white p-6 rounded-[2rem] border shadow-sm flex flex-col justify-center items-center">
                                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Total Patients</span>
                                <span className="text-4xl font-black text-indigo-600">{appointments.length}</span>
                            </div>
                            <div className="bg-amber-50 p-6 rounded-[2rem] border border-amber-100 flex flex-col justify-center items-center">
                                <span className="text-[10px] font-black text-amber-500 uppercase tracking-widest mb-1">Pending</span>
                                <span className="text-4xl font-black text-amber-600">{pendingCount}</span>
                            </div>
                            <div className="bg-emerald-50 p-6 rounded-[2rem] border border-emerald-100 flex flex-col justify-center items-center">
                                <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest mb-1">Completed</span>
                                <span className="text-4xl font-black text-emerald-600">{completedCount}</span>
                            </div>
                        </div>

                        {/* Queue List */}
                        <h2 className="text-2xl font-black mb-6 uppercase italic text-slate-800">Patient Queue</h2>
                        {appointments.length === 0 ? (
                            <div className="text-center py-20 bg-white rounded-[3rem] border border-dashed">
                                <p className="text-slate-400 font-black text-xs uppercase tracking-widest">No patient requests yet</p>
                            </div>
                        ) : appointments.map(app => (
                            <div key={app.id} className="bg-white p-8 rounded-[2.5rem] shadow-sm border mb-5 flex flex-col md:flex-row justify-between items-center gap-6 hover:shadow-xl transition-all">
                                <div className="flex items-center gap-6 w-full">
                                    <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center text-2xl font-black text-slate-400 shadow-inner">{app.patient?.name?.charAt(0)}</div>
                                    <div>
                                        <h4 className="font-black text-xl uppercase italic text-slate-800">{app.patient?.name}</h4>
                                        <p className="text-indigo-600 font-bold text-xs uppercase mt-1 tracking-widest">Issue: {app.symptoms}</p>
                                    </div>
                                </div>
                                <div className="flex gap-3 w-full md:w-auto">
                                    {app.status === 'PENDING' && (
                                        <>
                                            <button onClick={() => updateStatus(app.id, 'CONFIRMED')} className="flex-1 md:flex-none bg-emerald-500 text-white px-6 py-4 rounded-xl text-[10px] font-black uppercase shadow-lg shadow-emerald-200">Accept</button>
                                            <button onClick={() => updateStatus(app.id, 'CANCELLED')} className="flex-1 md:flex-none bg-rose-50 text-rose-600 px-6 py-4 rounded-xl text-[10px] font-black uppercase">Decline</button>
                                        </>
                                    )}
                                    {app.status === 'CONFIRMED' && (
                                        <button onClick={() => setSelectedApp(app)} className="w-full bg-slate-900 text-white px-8 py-4 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-xl">Complete & Prescribe</button>
                                    )}
                                    {(app.status === 'COMPLETED' || app.status === 'CANCELLED') && (
                                        <span className={`px-6 py-4 rounded-xl text-[10px] font-black uppercase w-full text-center ${app.status === 'COMPLETED' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>{app.status}</span>
                                    )}
                                </div>
                            </div>
                        ))}
                    </motion.div>
                ) : (
                    /* Profile View */
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-2xl mx-auto bg-white p-12 rounded-[4rem] shadow-xl border">
                        <h2 className="text-3xl font-black mb-8 uppercase italic">Edit Practice Profile</h2>
                        <form onSubmit={handleUpdateProfile} className="space-y-6">
                            <div>
                                <label className="text-[10px] font-black text-slate-400 uppercase ml-2 mb-2 block">Specialty</label>
                                <select required value={profile.specialization} className="w-full p-5 bg-slate-50 border-2 border-transparent focus:border-indigo-500 rounded-2xl font-bold outline-none" onChange={(e) => setProfile({ ...profile, specialization: e.target.value })}>
                                    <option value="" disabled>Select Specialization</option>
                                    {SPECIALIZATIONS.map(s => <option key={s} value={s}>{s}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="text-[10px] font-black text-slate-400 uppercase ml-2 mb-2 block">Degrees</label>
                                <input type="text" placeholder="e.g. MBBS, MD" required value={profile.qualification} className="w-full p-5 bg-slate-50 border-2 border-transparent focus:border-indigo-500 rounded-2xl font-bold outline-none" onChange={(e) => setProfile({ ...profile, qualification: e.target.value })} />
                            </div>
                            <div>
                                <label className="text-[10px] font-black text-slate-400 uppercase ml-2 mb-2 block">Consultation Fee (₹)</label>
                                <input type="number" required value={profile.consultationFee} className="w-full p-5 bg-slate-50 border-2 border-transparent focus:border-indigo-500 rounded-2xl font-bold outline-none" onChange={(e) => setProfile({ ...profile, consultationFee: e.target.value })} />
                            </div>
                            <div>
                                <label className="text-[10px] font-black text-slate-400 uppercase ml-2 mb-2 block">Clinic Address</label>
                                <textarea required value={profile.clinicAddress} className="w-full p-5 bg-slate-50 border-2 border-transparent focus:border-indigo-500 rounded-2xl font-bold h-32 outline-none resize-none" onChange={(e) => setProfile({ ...profile, clinicAddress: e.target.value })} />
                            </div>
                            <button type="submit" className="w-full bg-indigo-600 text-white p-6 rounded-3xl font-black uppercase tracking-widest shadow-xl shadow-indigo-200 hover:bg-indigo-700 transition-all mt-4">Save & Publish Profile</button>
                        </form>
                    </motion.div>
                )}
            </main>

            {/* Prescription Modal */}
            <AnimatePresence>
                {selectedApp && (
                    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-50 flex items-center justify-center p-4">
                        <motion.div initial={{ y: 50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="bg-white p-12 rounded-[4rem] w-full max-w-2xl shadow-2xl">
                            <div className="mb-8">
                                <h2 className="text-3xl font-black italic uppercase text-indigo-600">Write Prescription</h2>
                                <p className="text-slate-400 font-bold text-xs uppercase mt-1 tracking-widest">Patient: {selectedApp.patient?.name}</p>
                            </div>
                            <form onSubmit={submitPrescription} className="space-y-6">
                                <div>
                                    <label className="text-[10px] font-black text-slate-400 uppercase ml-2 mb-2 block">Medicines (Rx)</label>
                                    <textarea placeholder="e.g. Paracetamol 500mg - 1-0-1 (3 Days)" required className="w-full p-6 bg-slate-50 border-2 border-transparent focus:border-indigo-500 rounded-[2rem] font-bold h-40 outline-none resize-none" onChange={(e) => setRx({ ...rx, medicines: e.target.value })} />
                                </div>
                                <div>
                                    <label className="text-[10px] font-black text-slate-400 uppercase ml-2 mb-2 block">Advice & Instructions</label>
                                    <textarea placeholder="e.g. Drink warm water, take rest..." className="w-full p-6 bg-slate-50 border-2 border-transparent focus:border-indigo-500 rounded-[2rem] font-bold h-32 outline-none resize-none" onChange={(e) => setRx({ ...rx, advice: e.target.value })} />
                                </div>
                                <div className="flex gap-4 pt-4">
                                    <button type="submit" className="flex-1 bg-slate-900 text-white p-6 rounded-3xl font-black uppercase tracking-widest shadow-xl hover:bg-indigo-600 transition-all">Send & Complete</button>
                                    <button type="button" onClick={() => setSelectedApp(null)} className="px-10 text-slate-400 font-black uppercase text-[10px]">Cancel</button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default DoctorDashboard;