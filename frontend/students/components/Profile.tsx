import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { User, MapPin, Mail, BookOpen, GraduationCap, Monitor, Edit3, Sparkles, Star, Trash2, AlertTriangle, Loader2 } from 'lucide-react';
import { useClerk } from '@clerk/nextjs';
import { useAuth } from '@/frontend/contexts/AuthContext';
import { FramedAvatar } from '@/frontend/components/ui/FramedAvatar';
import { xpForLevel } from '@/frontend/lib/xp-config';

export function Profile() {
    const { user } = useAuth();
    const { signOut } = useClerk();
    const router = useRouter();
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [confirmText, setConfirmText] = useState('');
    const [deleting, setDeleting] = useState(false);
    const [deleteError, setDeleteError] = useState('');

    if (!user) return null;

    const handleDeleteAccount = async () => {
        if (confirmText.trim().toUpperCase() !== 'DELETE') {
            setDeleteError('Please type DELETE to confirm account deletion.');
            return;
        }
        setDeleting(true);
        setDeleteError('');
        try {
            const res = await fetch('/api/student/account', { method: 'DELETE' });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) {
                setDeleteError(data.error || 'Could not delete account. Please try again.');
                setDeleting(false);
                return;
            }
            try {
                await signOut();
            } catch {
                // Ignore if already signed out
            }
            window.location.href = '/';
        } catch {
            setDeleteError('Network error. Please try again.');
            setDeleting(false);
        }
    };

    const nextLevelStartXP = xpForLevel((user.level || 1) + 1);
    const progressPercent = nextLevelStartXP > 0 
        ? Math.min(100, Math.max(0, Math.round(((user.xp || 0) / nextLevelStartXP) * 100))) 
        : 100;

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* Profile Header */}
            <div className="relative">
                <div className="h-48 rounded-2xl bg-gradient-to-br from-[#EFF6FF] via-[#F5F5F6] to-[#F1F2F4] shadow-inner overflow-hidden">
                    <div className="absolute inset-0 bg-white/10 backdrop-blur-[2px]"></div>
                    <div className="absolute top-6 right-6 flex gap-2">
                        <button
                            type="button"
                            onClick={() => router.push('/student/profile/customization')}
                            aria-label="Customize profile"
                            className="p-2.5 bg-white/75 backdrop-blur-md rounded-xl text-[#151515] hover:bg-white transition-all border border-white/40 shadow-sm cursor-pointer"
                        >
                            <Sparkles size={18} />
                        </button>
                    </div>
                </div>

                <div className="px-8 relative -mt-16 flex flex-col md:flex-row items-center md:items-end gap-6 text-center md:text-left">
                    <FramedAvatar
                        name={user.name || 'Student'}
                        avatarUrl={user.avatarUrl}
                        frameKey={user.equippedFrame}
                        sizeClass="h-32 w-32"
                        roundedClass="rounded-2xl shadow-2xl"
                        textClass="text-4xl font-black"
                        fallbackClass="bg-white text-[#151515]"
                        className="z-10 transform hover:scale-105 transition-transform duration-300"
                    />

                    <div className="flex-1 pb-2">
                        {user.equippedTitle && (
                            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#0ea5e9] mb-1">
                                🎖️ {user.equippedTitle}
                            </p>
                        )}
                        <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 mb-1">
                            <h2 className="text-3xl font-extrabold text-[#151515] tracking-tight">{user.name || 'Student Name'}</h2>
                            <div className="bg-[#151515] text-white px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-1">
                                ⚡ Level {user.level || 1}
                            </div>
                            <div className="bg-cyan-50 text-cyan-700 border border-cyan-200 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">
                                ✨ {user.xp || 0} Total XP
                            </div>
                        </div>
                        <p className="text-[#858585] font-bold text-sm tracking-wide">
                            {user.branch || 'Computer Science'} • Semester {user.semester || '6'} • {user.usn || '1LW21CS001'}
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-2.5 pb-2 w-full md:w-auto justify-center md:justify-end">
                        <button
                            type="button"
                            onClick={() => router.push('/student/profile/customization')}
                            className="h-10 px-4 bg-[#2563EB] hover:bg-[#1D4ED8] text-white rounded-xl shadow-sm transition-colors font-semibold text-xs flex items-center justify-center gap-2 cursor-pointer"
                        >
                            <Sparkles size={15} />
                            <span>Customize Profile</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => router.push('/student/settings')}
                            className="h-10 px-4 bg-white border border-[#ECEDEF] hover:bg-[#F5F5F6] text-[#151515] rounded-xl shadow-sm transition-colors font-semibold text-xs flex items-center justify-center gap-2 cursor-pointer"
                        >
                            <Edit3 size={15} />
                            <span>Settings</span>
                        </button>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left Column */}
                <div className="space-y-8">
                    {/* XP Progress Card */}
                    <div className="bg-white rounded-2xl p-8 border border-[#ECEDEF] shadow-sm space-y-4">
                        <h3 className="text-xs font-black text-[#151515] uppercase tracking-[0.2em] flex items-center gap-2">
                            🏆 Level & Experience
                        </h3>
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-2xl font-black text-[#151515]">Level {user.level || 1}</p>
                                <p className="text-xs text-[#858585] font-semibold uppercase mt-0.5">Title: {user.equippedTitle || 'Newcomer'}</p>
                            </div>
                            <span className="text-sm font-black text-cyan-600 bg-cyan-50 px-3 py-1 rounded-full">{user.xp || 0} XP</span>
                        </div>
                        
                        <div className="space-y-1">
                            <div className="flex justify-between text-[10px] font-bold text-[#858585]">
                                <span>Progress to next level</span>
                                <span>{user.xp || 0}/{nextLevelStartXP} XP</span>
                            </div>
                            <div className="h-2 w-full bg-[#F5F5F6] rounded-full overflow-hidden">
                                <div 
                                    className="h-full bg-cyan-500 rounded-full transition-all duration-500" 
                                    style={{ width: `${progressPercent}%` }}
                                />
                            </div>
                        </div>
                        <button 
                            type="button"
                            onClick={() => router.push('/student/rewards')}
                            className="w-full text-center bg-[#F5F5F6] hover:bg-[#151515] hover:text-white transition-colors text-[10px] font-black uppercase tracking-wider py-2.5 rounded-xl border border-[#ECEDEF] mt-2 block cursor-pointer"
                        >
                            View Reward Path
                        </button>
                    </div>

                    <div className="bg-white rounded-2xl p-8 border border-[#ECEDEF] shadow-sm">
                        <h3 className="text-xs font-black text-[#151515] uppercase tracking-[0.2em] mb-6 flex items-center gap-2">
                            <Star size={14} className="text-[#EFF6FF] fill-[#EFF6FF]" /> Academic Performance
                        </h3>
                        <div className="space-y-6">
                            {[
                                { label: 'Cumulative GPA', value: '9.4', total: '10', percent: 94, color: '#EFF6FF' },
                                { label: 'Course Completion', value: '18', total: '24', percent: 75, color: '#F5F5F6' },
                                { label: 'Attendance Rate', value: '92', total: '100', percent: 92, color: '#151515' }
                            ].map((stat, i) => (
                                <div key={i} className="space-y-2">
                                    <div className="flex justify-between items-end">
                                        <span className="text-xs font-bold text-[#858585]">{stat.label}</span>
                                        <span className="text-sm font-black text-[#151515]">{stat.value}<span className="text-[10px] text-[#858585] font-bold">/{stat.total}</span></span>
                                    </div>
                                    <div className="h-2 w-full bg-[#F5F5F6] rounded-full overflow-hidden">
                                        <div 
                                            className="h-full transition-all duration-1000 ease-out rounded-full" 
                                            style={{ width: `${stat.percent}%`, backgroundColor: stat.color }}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="bg-white rounded-2xl p-8 border border-[#ECEDEF] shadow-sm">
                        <h3 className="text-xs font-black text-[#151515] uppercase tracking-[0.2em] mb-6">Contact Info</h3>
                        <div className="space-y-4">
                            <div className="flex items-center gap-4 group">
                                <div className="h-10 w-10 rounded-xl bg-[#F5F5F6] flex items-center justify-center text-[#858585] group-hover:bg-[#EFF6FF] group-hover:text-[#151515] transition-colors">
                                    <Mail size={18} />
                                </div>
                                <div className="min-w-0">
                                    <p className="text-[10px] font-bold text-[#858585] uppercase">Email Address</p>
                                    <p className="text-sm font-extrabold text-[#151515] truncate">{user.email}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-4 group">
                                <div className="h-10 w-10 rounded-xl bg-[#F5F5F6] flex items-center justify-center text-[#858585] group-hover:bg-[#F5F5F6] group-hover:text-[#151515] transition-colors">
                                    <MapPin size={18} />
                                </div>
                                <div className="min-w-0">
                                    <p className="text-[10px] font-bold text-[#858585] uppercase">Location</p>
                                    <p className="text-sm font-extrabold text-[#151515]">Bangalore, India</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Column */}
                <div className="lg:col-span-2 space-y-8">
                    <div className="bg-white rounded-2xl p-8 border border-[#ECEDEF] shadow-sm">
                        <div className="flex items-center justify-between mb-8">
                            <h3 className="text-xs font-black text-[#151515] uppercase tracking-[0.2em]">Ongoing Courses</h3>
                            <button className="text-[10px] font-black text-[#151515] uppercase tracking-widest border-b-2 border-[#EFF6FF] pb-0.5">View All</button>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {[
                                { title: 'Advanced React Architecture', code: 'CS-302', instructor: 'Dr. Sarah Wilson', icon: <Monitor size={20} />, color: '#EFF6FF' },
                                { title: 'Database Systems', code: 'CS-405', instructor: 'Prof. Michael Brown', icon: <BookOpen size={20} />, color: '#F5F5F6' }
                            ].map((course, i) => (
                                <div key={i} className="p-5 rounded-2xl bg-[#F5F5F6] border border-[#ECEDEF] hover:border-[#151515] transition-all group cursor-pointer">
                                    <div className="flex items-start gap-4">
                                        <div className="h-12 w-12 rounded-xl bg-white shadow-sm flex items-center justify-center transition-colors group-hover:bg-[#151515] group-hover:text-white">
                                            {course.icon}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <h4 className="text-sm font-extrabold text-[#151515] truncate mb-0.5">{course.title}</h4>
                                            <p className="text-[10px] font-bold text-[#858585]">{course.code} • {course.instructor}</p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="bg-white rounded-2xl p-8 border border-[#ECEDEF] shadow-sm">
                        <h3 className="text-xs font-black text-[#151515] uppercase tracking-[0.2em] mb-6">Bio & Summary</h3>
                        <p className="text-sm font-medium text-[#151515] leading-relaxed italic border-l-4 border-[#EFF6FF] pl-6 py-2">
                            "Passionate Full-Stack Developer and UI Designer with a focus on building educational tools. I love solving complex architectural problems and creating smooth user experiences. Currently exploring the intersection of AI and student productivity."
                        </p>
                        <div className="grid grid-cols-1 md:grid-cols-3 mt-8 gap-6 pt-8 border-t border-[#ECEDEF]">
                            <div className="flex flex-col">
                                <span className="text-[10px] font-black text-[#858585] uppercase tracking-widest mb-1">Join Date</span>
                                <span className="text-xs font-extrabold text-[#151515]">Sept 2023</span>
                            </div>
                            <div className="flex flex-col">
                                <span className="text-[10px] font-black text-[#858585] uppercase tracking-widest mb-1">Learning Track</span>
                                <span className="text-xs font-extrabold text-[#151515]">Engineering</span>
                            </div>
                            <div className="flex flex-col">
                                <span className="text-[10px] font-black text-[#858585] uppercase tracking-widest mb-1">Certificates</span>
                                <span className="text-xs font-extrabold text-[#151515]">12 Completed</span>
                            </div>
                        </div>
                    </div>

                    {/* Delete Account / Danger Zone */}
                    <div className="bg-white rounded-2xl p-8 border border-red-200/80 shadow-sm space-y-4">
                        <div className="flex items-start justify-between gap-4">
                            <div className="space-y-1">
                                <h3 className="text-xs font-black text-red-600 uppercase tracking-[0.2em] flex items-center gap-2">
                                    <AlertTriangle size={14} /> Danger Zone
                                </h3>
                                <p className="text-xs text-[#858585] font-medium leading-relaxed">
                                    Permanently delete your LearnWave profile, study progress, and authentication account. This cannot be undone.
                                </p>
                            </div>
                            {!confirmOpen && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setDeleteError('');
                                        setConfirmText('');
                                        setConfirmOpen(true);
                                    }}
                                    className="shrink-0 h-10 px-5 rounded-2xl bg-red-50 hover:bg-red-600 text-red-600 hover:text-white border border-red-200 text-xs font-extrabold transition-colors flex items-center gap-2 cursor-pointer"
                                >
                                    <Trash2 size={14} /> Delete Account
                                </button>
                            )}
                        </div>

                        {confirmOpen && (
                            <div className="pt-4 border-t border-red-100 space-y-3">
                                <label htmlFor="delete-confirm-input" className="block text-xs font-bold text-[#151515]">
                                    Type <span className="font-mono text-red-600">DELETE</span> to permanently remove your account
                                </label>
                                <input
                                    id="delete-confirm-input"
                                    type="text"
                                    value={confirmText}
                                    onChange={(e) => setConfirmText(e.target.value)}
                                    placeholder="DELETE"
                                    className="w-full h-11 px-4 rounded-xl bg-[#F5F5F6] border border-red-200 text-sm font-semibold text-[#151515] focus:outline-none focus:border-red-500"
                                />
                                {deleteError && (
                                    <p role="alert" className="text-xs font-semibold text-red-600">
                                        {deleteError}
                                    </p>
                                )}
                                <div className="flex items-center gap-3">
                                    <button
                                        type="button"
                                        onClick={handleDeleteAccount}
                                        disabled={deleting}
                                        className="h-10 px-5 rounded-2xl bg-red-600 hover:bg-red-700 text-white text-xs font-extrabold transition-colors flex items-center gap-2 disabled:opacity-60 cursor-pointer"
                                    >
                                        {deleting ? (
                                            <>
                                                <Loader2 size={14} className="animate-spin" /> Deleting...
                                            </>
                                        ) : (
                                            'Confirm Delete'
                                        )}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setConfirmOpen(false)}
                                        disabled={deleting}
                                        className="h-10 px-5 rounded-2xl bg-[#F5F5F6] hover:bg-[#F1F2F4] text-[#151515] text-xs font-bold transition-colors cursor-pointer"
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
