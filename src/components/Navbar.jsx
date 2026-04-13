import React, { useState, useRef } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { 
  Home, Image, Video,
  Settings, LogOut, Menu, X, Sparkles,
  Camera, Upload, Check,
} from 'lucide-react';
import toast from 'react-hot-toast';

const NAV_LINKS = [
  { to: '/home',   icon: Home,  label: 'Home'   },
  { to: '/photos', icon: Image, label: 'Photos' },
  { to: '/videos', icon: Video, label: 'Videos' },
];

// Compress image to base64 JPEG
const compressImage = (file) => new Promise((resolve, reject) => {
  const url = URL.createObjectURL(file);
  const img = new window.Image();
  img.onload = () => {
    try {
      const SIZE = 300;
      const min = Math.min(img.width, img.height);
      const sx = (img.width - min) / 2;
      const sy = (img.height - min) / 2;
      const canvas = document.createElement('canvas');
      canvas.width = SIZE; canvas.height = SIZE;
      canvas.getContext('2d').drawImage(img, sx, sy, min, min, 0, 0, SIZE, SIZE);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL('image/jpeg', 0.7));
    } catch (e) { reject(e); }
  };
  img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Could not load image')); };
  img.src = url;
});

/* ── Profile Photo Modal ──────────────────────────────── */
function ProfileModal({ onClose }) {
  const { member, profilePhoto, updateProfilePhoto } = useAuth();
  const fileRef = useRef();
  const [preview, setPreview] = useState(profilePhoto);
  const [saving, setSaving] = useState(false);

  const handleFile = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const compressed = await compressImage(file);
      setPreview(compressed);
    } catch {
      toast.error('Could not load image');
    }
  };

  const handleSave = async () => {
    if (!preview || preview === profilePhoto) { onClose(); return; }
    setSaving(true);
    try {
      await updateProfilePhoto(preview);
      toast.success('Profile photo updated! ✨');
      onClose();
    } catch (err) {
      toast.error('Failed to save: ' + (err.message || ''));
    } finally {
      setSaving(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[200] flex items-center justify-center p-4"
      style={{ background: 'rgba(5,3,12,0.85)', backdropFilter: 'blur(16px)' }}
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 20 }}
        transition={{ type: 'spring', stiffness: 300, damping: 25 }}
        onClick={e => e.stopPropagation()}
        className="glass-strong rounded-3xl p-6 w-full max-w-xs text-center shadow-2xl"
        style={{ border: '1px solid rgba(190,75,240,0.2)' }}
      >
        {/* Close */}
        <button onClick={onClose} className="absolute top-4 right-4 w-8 h-8 rounded-full glass flex items-center justify-center text-white/50 hover:text-white transition-colors">
          <X size={16} />
        </button>

        <h2 className="font-playfair text-xl font-bold text-white mb-1">Profile Photo</h2>
        <p className="text-white/35 text-xs font-inter mb-6">Tap your avatar to change it</p>

        {/* Avatar Preview */}
        <div className="relative inline-block mb-6">
          <div
            className="w-28 h-28 rounded-full mx-auto overflow-hidden flex items-center justify-center text-4xl font-bold text-white cursor-pointer ring-4 ring-purple-400/30 hover:ring-purple-400/60 transition-all"
            style={{ background: preview ? 'transparent' : 'linear-gradient(135deg, #be4bf0, #f43f5e)' }}
            onClick={() => fileRef.current?.click()}
          >
            {preview
              ? <img src={preview} alt="profile" className="w-full h-full object-cover" />
              : (member?.name?.charAt(0) || '?')
            }
          </div>
          <button
            onClick={() => fileRef.current?.click()}
            className="absolute bottom-0 right-0 w-9 h-9 rounded-full flex items-center justify-center text-white shadow-xl"
            style={{ background: 'linear-gradient(135deg, #be4bf0, #f43f5e)' }}
          >
            <Camera size={15} />
          </button>
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />
        </div>

        <p className="text-white font-medium font-inter mb-1">{member?.name}</p>
        <p className="text-white/30 text-xs font-inter mb-6">Batch 2022-26 · CSE-C</p>

        <div className="flex gap-2">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 rounded-2xl text-sm font-medium text-white/50 glass hover:text-white transition-colors"
          >
            Cancel
          </button>
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={handleSave}
            disabled={saving || preview === profilePhoto}
            className="flex-1 py-2.5 rounded-2xl text-sm font-medium text-white flex items-center justify-center gap-2 disabled:opacity-40 transition-opacity"
            style={{ background: 'linear-gradient(135deg, #be4bf0, #f43f5e)' }}
          >
            {saving
              ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              : <><Check size={14} /> Save</>
            }
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  );
}

/* ── Avatar ───────────────────────────────────────────── */
function NavAvatar({ name, photoURL, size = 8 }) {
  const colors = `hsl(${((['Srinivas','Bhuvana','Aneesh','Tushar','Sandeepika','Vishal','Sreyas','Vikas','Vignan','Sai Pranith','Jones','Shashank','Amar'].indexOf(name?.split(' ')[0]) + 0) * 27)}, 70%, 60%)`;
  if (photoURL) {
    return (
      <div className={`w-${size} h-${size} rounded-full overflow-hidden flex-shrink-0`}>
        <img src={photoURL} alt={name} className="w-full h-full object-cover" />
      </div>
    );
  }
  return (
    <div
      className={`w-${size} h-${size} rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0`}
      style={{ background: 'linear-gradient(135deg, #be4bf0, #f43f5e)' }}
    >
      {name?.charAt(0) || '?'}
    </div>
  );
}

export default function Navbar() {
  const { member, profilePhoto, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    toast.success('Logged out. Come back soon! 💜');
    navigate('/login');
  };

  return (
    <>
      {/* Desktop Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 hidden md:block">
        <div className="glass-dark border-b border-white/5 px-6 py-3">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            {/* Logo */}
            <NavLink to="/home" className="flex items-center gap-2">
              <Sparkles size={18} className="text-purple-400" />
              <span className="font-playfair font-bold text-gradient text-lg">Slay Memories</span>
            </NavLink>

            {/* Links */}
            <div className="flex items-center gap-1">
              {NAV_LINKS.map(({ to, icon: Icon, label, external }) => 
                external ? (
                  <a
                    key={to}
                    href={to}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium text-white/50 hover:text-white hover:bg-white/5 transition-all duration-200"
                  >
                    <Icon size={15} />
                    {label}
                  </a>
                ) : (
                  <NavLink
                    key={to}
                    to={to}
                    className={({ isActive }) =>
                      `flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                        isActive 
                          ? 'text-white bg-white/10 shadow-lg' 
                          : 'text-white/50 hover:text-white hover:bg-white/5'
                      }`
                    }
                  >
                    <Icon size={15} />
                    {label}
                  </NavLink>
                )
              )}
            </div>

            {/* Right side */}
            <div className="flex items-center gap-3">
              {/* Clickable avatar → profile modal */}
              <button
                onClick={() => setProfileOpen(true)}
                className="flex items-center gap-2 group"
                title="Edit profile photo"
              >
                <div className="relative">
                  <NavAvatar name={member?.name} photoURL={profilePhoto} size={8} />
                  <div className="absolute inset-0 rounded-full bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <Camera size={12} className="text-white" />
                  </div>
                </div>
                <span className="text-sm text-white/60">{member?.name?.split(' ')[0]}</span>
              </button>

              {isAdmin && (
                <NavLink
                  to="/admin"
                  className="p-2 rounded-full hover:bg-white/10 text-white/50 hover:text-purple-400 transition-colors"
                >
                  <Settings size={16} />
                </NavLink>
              )}

              <button
                onClick={handleLogout}
                className="p-2 rounded-full hover:bg-white/10 text-white/50 hover:text-rose-400 transition-colors"
              >
                <LogOut size={16} />
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 md:hidden">
        <div className="glass-dark border-b border-white/5 px-5 py-3 flex items-center justify-between">
          <NavLink to="/home" className="flex items-center gap-2">
            <span className="font-playfair font-bold text-gradient text-base">Slay Memories</span>
          </NavLink>
          <div className="flex items-center gap-3">
            {/* Mobile avatar */}
            <button onClick={() => setProfileOpen(true)} className="relative group" title="Edit profile photo">
              <NavAvatar name={member?.name} photoURL={profilePhoto} size={8} />
              <div className="absolute inset-0 rounded-full bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <Camera size={10} className="text-white" />
              </div>
            </button>
            <button onClick={() => setMenuOpen(!menuOpen)} className="text-white/70">
              {menuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {menuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="glass-dark border-b border-white/5 overflow-hidden"
            >
              <div className="px-5 py-4 space-y-1">
                {NAV_LINKS.map(({ to, icon: Icon, label, external }) => 
                  external ? (
                    <a
                      key={to}
                      href={to}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-white/50 hover:text-white hover:bg-white/5 transition-all"
                    >
                      <Icon size={16} />
                      {label}
                    </a>
                  ) : (
                    <NavLink
                      key={to}
                      to={to}
                      onClick={() => setMenuOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                          isActive 
                            ? 'text-white bg-white/10' 
                            : 'text-white/50 hover:text-white hover:bg-white/5'
                        }`
                      }
                    >
                      <Icon size={16} />
                      {label}
                    </NavLink>
                  )
                )}

                {isAdmin && (
                  <NavLink
                    to="/admin"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-purple-400 hover:bg-white/5"
                  >
                    <Settings size={16} />
                    Admin Panel
                  </NavLink>
                )}

                <div className="border-t border-white/10 mt-2 pt-2 flex items-center justify-between px-1">
                  <button
                    onClick={() => { setMenuOpen(false); setProfileOpen(true); }}
                    className="flex items-center gap-2 group"
                  >
                    <div className="relative">
                      <NavAvatar name={member?.name} photoURL={profilePhoto} size={7} />
                      <div className="absolute inset-0 rounded-full bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <Camera size={10} className="text-white" />
                      </div>
                    </div>
                    <span className="text-sm text-white/60">{member?.name}</span>
                  </button>
                  <button onClick={handleLogout} className="text-white/40 hover:text-rose-400 py-2 px-3 text-sm flex items-center gap-2">
                    <LogOut size={14} /> Logout
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      {/* Spacer */}
      <div className="h-14" />

      {/* Profile Modal */}
      <AnimatePresence>
        {profileOpen && <ProfileModal onClose={() => setProfileOpen(false)} />}
      </AnimatePresence>
    </>
  );
}
