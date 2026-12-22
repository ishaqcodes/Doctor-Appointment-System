import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import { SPECIALIZATIONS } from './Auth'; // Import dropdown list

const PatientDashboard = () => {
    const [doctors, setDoctors] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedSpec, setSelectedSpec] = useState('All');
    const [appointments, setAppointments] = useState([]);
    const [view, setView] = useState('find');
    const [selectedDoc, setSelectedDoc] = useState(null);
    const [booking, setBooking] = useState({ time: '', symptoms: '' });
    const [rxModal, setRxModal] = useState(null); // To view prescription

    const user = JSON.parse(localStorage.getItem("user"));
    const navigate = useNavigate();

    const tabs = ["All", ...SPECIALIZATIONS];

    useEffect(() => { fetchInitialData(); }, []);

    const fetchInitialData = async () => {
        try {
            const [docRes, appRes] = await Promise.all([
                axios.get("http://localhost:8080/api/doctors/all"),
                axios.get(`http://localhost:8080/api/appointments/patient/${user.id}`)
            ]);
            setDoctors(docRes.data || []);
            setAppointments(appRes.data || []);
        } catch (e) { toast.error("Error connecting to server!"); }
    };

    // ROBUST FILTER LOGIC (Never misses a doctor)
    const filteredDoctors = doctors.filter(doc => {
        const docName = doc.user?.name?.toLowerCase() || "";
        const docSpec = doc.specialization || "General Physician";

        const matchesSearch = docName.includes(searchTerm.toLowerCase());
        const matchesSpec = selectedSpec === 'All' || docSpec === selectedSpec;

        return matchesSearch && matchesSpec;
    });

    const handleBooking = async (e) => {
        e.preventDefault();
        const loading = toast.loading("Booking slot...");
        try {
            await axios.post("http://localhost:8080/api/appointments/book", {
                patient: { id: user.id }, doctor: { id: selectedDoc.id },
                appointmentTime: booking.time, symptoms: booking.symptoms, status: 'PENDING'
            });
            toast.success("Request Sent Successfully!", { id: loading });
            setSelectedDoc(null);
            fetchInitialData();
            setView('records'); // Auto switch to records after booking
        } catch (err) { toast.error("Booking failed!", { id: loading }); }
    };

    const viewPrescription = async (appId) => {
        try {
            const res = await axios.get(`http://localhost:8080/api/prescriptions/appointment/${appId}`);
            setRxModal(res.data);
        } catch (e) { toast.error("Prescription not uploaded yet."); }
    };

    return (
        <div className="min-h-screen bg-[#F4F7FF]">
            {/* Professional Navbar */}
            <nav className="p-6 bg-white border-b flex justify-between items-center sticky top-0 z-40 shadow-sm">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-black italic shadow-lg shadow-indigo-200">H</div>
                    <h2 className="text-2xl font-black text-slate-800 tracking-tighter hidden md:block">HEALTHSYNC</h2>
                </div>
                <div className="flex items-center gap-2 md:gap-4 bg-slate-50 p-1.5 rounded-2xl border">
                    <button onClick={() => setView('find')} className={`px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${view === 'find' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}>Find Doctors</button>
                    <button onClick={() => setView('records')} className={`px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${view === 'records' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}>My Visits</button>
                    <div className="w-[1px] h-6 bg-slate-200 mx-1"></div>
                    <button onClick={() => { localStorage.clear(); navigate('/'); }} className="text-rose-500 font-black text-[10px] uppercase px-4 hover:scale-105 transition-all">Logout</button>
                </div>
            </nav>

            <main className="max-w-7xl mx-auto p-8">
                {view === 'find' ? (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                        <div className="mb-10 text-center md:text-left">
                            <h1 className="text-4xl font-black text-slate-900 mb-2">Hello, {user.name} 👋</h1>
                            <p className="text-slate-400 font-bold mb-8 uppercase text-[10px] tracking-[0.2em]">Book your next top-tier consultation</p>

                            {/* Scrollable Categories */}
                            <div className="flex gap-3 overflow-x-auto no-scrollbar pb-4 mb-6">
                                {tabs.map(s => (
                                    <button key={s} onClick={() => setSelectedSpec(s)}
                                        className={`px-6 py-3 rounded-2xl whitespace-nowrap text-[11px] font-black uppercase transition-all ${selectedSpec === s ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200' : 'bg-white text-slate-500 border border-slate-200 hover:bg-slate-50'}`}>
                                        {s}
                                    </button>
                                ))}
                            </div>

                            <input type="text" placeholder="Search doctor by name..."
                                className="w-full max-w-xl p-6 bg-white shadow-xl shadow-slate-200/50 rounded-[2rem] outline-none border-2 border-transparent focus:border-indigo-500 font-bold text-slate-700 transition-all"
                                onChange={(e) => setSearchTerm(e.target.value)} />
                        </div>

                        <div className="grid md:grid-cols-3 gap-8">
                            {filteredDoctors.length > 0 ? filteredDoctors.map(doc => (
                                <div key={doc.id} className="glass-card p-8 rounded-[3rem] group">
                                    <div className="flex justify-between items-start mb-6">
                                        <span className="bg-indigo-50 text-indigo-600 px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest">{doc.specialization || 'General'}</span>
                                        <div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center font-black text-slate-400 text-xl group-hover:bg-indigo-600 group-hover:text-white transition-all">{doc.user?.name?.charAt(0)}</div>
                                    </div>
                                    <h3 className="text-2xl font-black text-slate-800 uppercase leading-tight">Dr. {doc.user?.name}</h3>
                                    <p className="text-slate-400 text-xs font-bold mb-6 italic">{doc.qualification}</p>

                                    <div className="space-y-2 mb-8">
                                        <p className="text-[11px] font-bold text-slate-500 flex items-center gap-2"><span className="text-lg">📍</span> {doc.clinicAddress}</p>
                                        <p className="text-[11px] font-bold text-slate-500 flex items-center gap-2"><span className="text-lg">💰</span> ₹{doc.consultationFee} / Visit</p>
                                    </div>

                                    <button onClick={() => setSelectedDoc(doc)} className="w-full bg-slate-900 text-white p-5 rounded-2xl font-black uppercase text-[10px] tracking-widest hover:bg-indigo-600 transition-all shadow-lg">Book Appointment</button>
                                </div>
                            )) : (
                                <div className="col-span-3 text-center py-32 bg-white rounded-[4rem] border-4 border-dashed border-slate-100">
                                    <p className="text-slate-400 font-black uppercase text-sm tracking-widest">No doctors found in this category</p>
                                </div>
                            )}
                        </div>
                    </motion.div>
                ) : (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-4xl mx-auto">
                        <h2 className="text-3xl font-black mb-8 uppercase text-slate-800">Your Consultations</h2>
                        <div className="space-y-4">
                            {appointments.length > 0 ? appointments.map(app => (
                                <div key={app.id} className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 flex flex-col md:flex-row justify-between items-center gap-6 hover:shadow-xl transition-all">
                                    <div className="flex items-center gap-6">
                                        <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center text-2xl font-black text-slate-400 italic shadow-inner">
                                            {app.doctor?.user?.name?.charAt(0)}
                                        </div>
                                        <div>
                                            <p className="font-black text-xl text-slate-800 uppercase tracking-tight">Dr. {app.doctor?.user?.name}</p>
                                            <div className="flex gap-4 mt-2">
                                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest bg-slate-50 px-3 py-1 rounded-lg">📅 {new Date(app.appointmentTime).toLocaleDateString()}</p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <span className={`status-badge status-${app.status}`}>{app.status}</span>
                                        {app.status === 'COMPLETED' && (
                                            <button onClick={() => viewPrescription(app.id)} className="bg-slate-900 text-white px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-indigo-600 transition-all shadow-md">View Rx</button>
                                        )}
                                    </div>
                                </div>
                            )) : (
                                <div className="text-center py-20 bg-white rounded-[3rem] border">
                                    <p className="text-slate-400 font-bold uppercase text-xs">No medical history found</p>
                                </div>
                            )}
                        </div>
                    </motion.div>
                )}
            </main>

            {/* Booking Modal */}
            <AnimatePresence>
                {selectedDoc && (
                    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-md z-[100] flex items-center justify-center p-4">
                        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="bg-white p-12 rounded-[4rem] w-full max-w-md shadow-2xl border border-white">
                            <h3 className="text-2xl font-black mb-8 uppercase text-slate-800">Schedule Visit</h3>
                            <form onSubmit={handleBooking} className="space-y-6">
                                <div>
                                    <label className="text-[10px] font-black text-slate-400 uppercase ml-2 mb-2 block">Select Date & Time</label>
                                    <input type="datetime-local" required className="w-full p-5 bg-slate-50 border-2 border-transparent focus:border-indigo-600 rounded-2xl font-bold outline-none transition-all" onChange={(e) => setBooking({ ...booking, time: e.target.value })} />
                                </div>
                                <div>
                                    <label className="text-[10px] font-black text-slate-400 uppercase ml-2 mb-2 block">Symptoms / Reason</label>
                                    <textarea placeholder="e.g. Fever, Body ache..." required className="w-full p-5 bg-slate-50 border-2 border-transparent focus:border-indigo-600 rounded-2xl font-bold h-32 outline-none resize-none transition-all" onChange={(e) => setBooking({ ...booking, symptoms: e.target.value })} />
                                </div>
                                <button type="submit" className="w-full bg-indigo-600 text-white p-6 rounded-2xl font-black uppercase tracking-widest shadow-xl hover:bg-indigo-700 transition-all">Confirm Booking</button>
                                <button type="button" onClick={() => setSelectedDoc(null)} className="w-full text-slate-400 font-black uppercase text-[10px] mt-2 py-4">Cancel</button>
                            </form>
                        </motion.div>
                    </div>
                )}

                {/* Prescription Modal */}
                {rxModal && (
                    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[100] flex items-center justify-center p-4">
                        <motion.div initial={{ y: 50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="bg-white p-12 rounded-[4rem] w-full max-w-lg shadow-2xl relative overflow-hidden">
                            <div className="absolute top-0 left-0 w-full h-3 bg-indigo-600"></div>
                            <h2 className="text-3xl font-black italic uppercase text-indigo-600 mb-2">Digital Rx</h2>
                            <p className="text-slate-400 font-bold text-xs uppercase mb-8 tracking-widest">Date: {rxModal.dateGenerated}</p>

                            <div className="space-y-6">
                                <div className="bg-slate-50 p-6 rounded-[2rem]">
                                    <h4 className="text-[10px] font-black uppercase text-indigo-600 mb-2">Medicines Prescribed</h4>
                                    <p className="font-bold text-slate-800 whitespace-pre-wrap">{rxModal.medicines}</p>
                                </div>
                                <div className="bg-amber-50 p-6 rounded-[2rem]">
                                    <h4 className="text-[10px] font-black uppercase text-amber-600 mb-2">Doctor's Advice</h4>
                                    <p className="font-bold text-amber-900 whitespace-pre-wrap">{rxModal.advice}</p>
                                </div>
                            </div>
                            <button onClick={() => setRxModal(null)} className="w-full mt-8 bg-slate-900 text-white p-5 rounded-2xl font-black uppercase tracking-widest shadow-xl">Close Report</button>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default PatientDashboard;