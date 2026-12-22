import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

const DoctorProfile = () => {
    const [profile, setProfile] = useState({ specialization: '', consultationFee: '', clinicAddress: '' });
    const user = JSON.parse(localStorage.getItem("user"));
    const navigate = useNavigate();

    useEffect(() => {
        // Fetch existing profile if any
        axios.get(`http://localhost:8080/api/doctors/user/${user.id}`)
            .then(res => setProfile(res.data))
            .catch(() => console.log("New Doctor Profile"));
    }, [user.id]);

    const handleUpdate = async (e) => {
        e.preventDefault();
        const loading = toast.loading("Updating Clinical Profile...");
        try {
            const payload = { ...profile, user: { id: user.id } };
            await axios.post("http://localhost:8080/api/doctors/update", payload);
            toast.success("Profile Verified & Updated!", { id: loading });
            navigate('/doctor-dashboard');
        } catch (err) { toast.error("Update Failed", { id: loading }); }
    };

    return (
        <div className="min-h-screen bg-[#F4F7FF] flex items-center justify-center p-6">
            <div className="glass-card p-12 rounded-[3.5rem] w-full max-w-xl shadow-2xl">
                <h2 className="text-3xl font-black italic mb-2 uppercase text-indigo-600">Profile Setup</h2>
                <p className="text-slate-400 font-bold text-xs uppercase mb-10 tracking-widest">Verification for Dr. {user.name}</p>

                <form onSubmit={handleUpdate} className="space-y-6">
                    <div>
                        <label className="text-[10px] font-black text-slate-400 uppercase ml-2">Area of Specialization</label>
                        <select className="w-full p-5 mt-2 bg-slate-50 rounded-2xl font-bold outline-none border-2 border-transparent focus:border-indigo-600"
                            onChange={(e) => setProfile({ ...profile, specialization: e.target.value })} value={profile.specialization}>
                            <option>Heart Specialist</option>
                            <option>Skin Specialist</option>
                            <option>Dentist</option>
                            <option>General Physician</option>
                        </select>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="text-[10px] font-black text-slate-400 uppercase ml-2">Consultation Fee (₹)</label>
                            <input type="number" className="w-full p-5 mt-2 bg-slate-50 rounded-2xl font-bold"
                                placeholder="500" value={profile.consultationFee} onChange={(e) => setProfile({ ...profile, consultationFee: e.target.value })} />
                        </div>
                        <div>
                            <label className="text-[10px] font-black text-slate-400 uppercase ml-2">Years of Exp.</label>
                            <input type="number" className="w-full p-5 mt-2 bg-slate-50 rounded-2xl font-bold" placeholder="5" />
                        </div>
                    </div>
                    <div>
                        <label className="text-[10px] font-black text-slate-400 uppercase ml-2">Clinic Address</label>
                        <textarea className="w-full p-5 mt-2 bg-slate-50 rounded-2xl font-bold h-24"
                            placeholder="Full address of your clinic..." value={profile.clinicAddress} onChange={(e) => setProfile({ ...profile, clinicAddress: e.target.value })} />
                    </div>
                    <button type="submit" className="w-full bg-slate-900 text-white p-6 rounded-2xl font-black uppercase tracking-widest hover:bg-indigo-600 transition-all shadow-xl shadow-slate-200">Save Professional Profile</button>
                </form>
            </div>
        </div>
    );
};
export default DoctorProfile;