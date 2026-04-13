import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, Image as ImageIcon, Video, Trash2, X, CheckCircle, AlertCircle } from 'lucide-react';
import {
  collection, addDoc, deleteDoc, doc,
  serverTimestamp, onSnapshot, query, orderBy
} from 'firebase/firestore';
import { ref, uploadBytesResumable, getDownloadURL, deleteObject } from 'firebase/storage';
import { db, storage } from '../firebase/firebase';
import Navbar from '../components/Navbar';
import toast from 'react-hot-toast';


const TABS = [
  { id: 'photos', label: 'Photos', icon: ImageIcon, color: '#be4bf0' },
  { id: 'videos', label: 'Videos', icon: Video,     color: '#f43f5e' },
];

// ─── Upload Queue Item ──────────────────────────────────────────────────────
function UploadItem({ item }) {
  return (
    <div className="flex items-center gap-3 py-2">
      <div className="flex-1 min-w-0">
        <p className="text-white/70 text-xs truncate">{item.name}</p>
        <div className="mt-1 w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
          <motion.div
            className="h-full rounded-full"
            style={{ background: 'linear-gradient(90deg, #be4bf0, #f43f5e)' }}
            animate={{ width: `${item.progress}%` }}
            transition={{ duration: 0.2 }}
          />
        </div>
      </div>
      <div className="flex-shrink-0 w-5 h-5 flex items-center justify-center">
        {item.status === 'done'  && <CheckCircle size={16} className="text-emerald-400" />}
        {item.status === 'error' && <AlertCircle size={16} className="text-rose-400" />}
        {item.status === 'uploading' && (
          <span className="text-white/40 text-xs">{Math.round(item.progress)}%</span>
        )}
      </div>
    </div>
  );
}

// ─── Photos Tab ─────────────────────────────────────────────────────────────
function PhotosTab() {
  const [photos, setPhotos]   = useState([]);
  const [queue, setQueue]     = useState([]);   // { id, name, progress, status }
  const [dragging, setDragging] = useState(false);
  const fileRef = useRef();

  React.useEffect(() => {
    const q = query(collection(db, 'photos'), orderBy('uploadedAt', 'desc'));
    return onSnapshot(q, snap =>
      setPhotos(snap.docs.map(d => ({ id: d.id, ...d.data() })))
    );
  }, []);

  const uploadFiles = (files) => {
    Array.from(files).forEach(file => {
      const itemId = `${Date.now()}_${Math.random()}`;
      setQueue(q => [...q, { id: itemId, name: file.name, progress: 0, status: 'uploading' }]);

      const storageRef = ref(storage, `photos/${Date.now()}_${file.name}`);
      const task = uploadBytesResumable(storageRef, file);

      task.on('state_changed',
        snap => {
          const pct = (snap.bytesTransferred / snap.totalBytes) * 100;
          setQueue(q => q.map(i => i.id === itemId ? { ...i, progress: pct } : i));
        },
        () => {
          setQueue(q => q.map(i => i.id === itemId ? { ...i, status: 'error' } : i));
          toast.error(`Failed: ${file.name}`);
        },
        async () => {
          const url = await getDownloadURL(task.snapshot.ref);
          await addDoc(collection(db, 'photos'), {
            url,
            storagePath: task.snapshot.ref.fullPath,
            uploadedAt: serverTimestamp(),
          });
          setQueue(q => q.map(i => i.id === itemId ? { ...i, status: 'done', progress: 100 } : i));
          setTimeout(() => setQueue(q => q.filter(i => i.id !== itemId)), 2000);
          toast.success('Photo added! 📸');
        }
      );
    });
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const files = [...e.dataTransfer.files].filter(f => f.type.startsWith('image/'));
    if (files.length) uploadFiles(files);
  };

  const handleDelete = async (photo) => {
    if (!confirm('Delete this photo?')) return;
    await deleteDoc(doc(db, 'photos', photo.id));
    if (photo.storagePath) {
      try { await deleteObject(ref(storage, photo.storagePath)); } catch {}
    }
    toast.success('Deleted');
  };

  return (
    <div className="space-y-6">
      {/* Upload Box */}
      <div className="glass rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-playfair text-white font-semibold text-lg">Upload Photos</h3>
        </div>

        {/* Drop Zone */}
        <label
          onDragOver={e => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          className="block cursor-pointer"
        >
          <motion.div
            animate={{ borderColor: dragging ? 'rgba(190,75,240,0.7)' : 'rgba(255,255,255,0.1)' }}
            className="border-2 border-dashed rounded-xl p-10 text-center transition-colors"
            style={{ background: dragging ? 'rgba(190,75,240,0.04)' : 'transparent' }}
          >
            <Upload size={32} className="text-white/20 mx-auto mb-3" />
            <p className="text-white/50 text-sm">Drag & drop photos here, or click to browse</p>
            <p className="text-white/20 text-xs mt-1">JPG, PNG, WebP — multiple files OK</p>
          </motion.div>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={e => uploadFiles(e.target.files)}
          />
        </label>

        {/* Upload Queue */}
        {queue.length > 0 && (
          <div className="divide-y divide-white/5">
            {queue.map(item => <UploadItem key={item.id} item={item} />)}
          </div>
        )}
      </div>

      {/* Photo Grid */}
      <div>
        <h3 className="font-playfair text-white font-semibold text-base mb-3">
          All Photos ({photos.length})
        </h3>
        {photos.length === 0 ? (
          <div className="text-center py-12 glass rounded-2xl">
            <ImageIcon size={36} className="text-white/10 mx-auto mb-2" />
            <p className="text-white/30 text-sm">No photos yet — upload some above!</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
            <AnimatePresence>
              {photos.map(photo => (
                <motion.div
                  key={photo.id}
                  layout
                  initial={{ opacity: 0, scale: 0.85 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.85 }}
                  className="group relative rounded-xl overflow-hidden aspect-square"
                >
                  <img
                    src={photo.url}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                  {/* Delete overlay */}
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => handleDelete(photo)}
                      className="w-10 h-10 rounded-full bg-rose-500/90 flex items-center justify-center text-white shadow-lg"
                    >
                      <Trash2 size={16} />
                    </motion.button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Videos Tab ─────────────────────────────────────────────────────────────
function VideosTab() {
  const [videos, setVideos]   = useState([]);
  const [queue, setQueue]     = useState([]);
  const [dragging, setDragging] = useState(false);
  const fileRef = useRef();

  React.useEffect(() => {
    const q = query(collection(db, 'videos'), orderBy('uploadedAt', 'desc'));
    return onSnapshot(q, snap =>
      setVideos(snap.docs.map(d => ({ id: d.id, ...d.data() })))
    );
  }, []);

  const uploadFiles = (files) => {
    Array.from(files).forEach(file => {
      const itemId = `${Date.now()}_${Math.random()}`;
      setQueue(q => [...q, { id: itemId, name: file.name, progress: 0, status: 'uploading' }]);

      const storageRef = ref(storage, `videos/${Date.now()}_${file.name}`);
      const task = uploadBytesResumable(storageRef, file);

      task.on('state_changed',
        snap => {
          const pct = (snap.bytesTransferred / snap.totalBytes) * 100;
          setQueue(q => q.map(i => i.id === itemId ? { ...i, progress: pct } : i));
        },
        () => {
          setQueue(q => q.map(i => i.id === itemId ? { ...i, status: 'error' } : i));
          toast.error(`Failed: ${file.name}`);
        },
        async () => {
          const url = await getDownloadURL(task.snapshot.ref);
          await addDoc(collection(db, 'videos'), {
            url,
            storagePath: task.snapshot.ref.fullPath,
            uploadedAt: serverTimestamp(),
          });
          setQueue(q => q.map(i => i.id === itemId ? { ...i, status: 'done', progress: 100 } : i));
          setTimeout(() => setQueue(q => q.filter(i => i.id !== itemId)), 2000);
          toast.success('Video added! 🎬');
        }
      );
    });
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const files = [...e.dataTransfer.files].filter(f => f.type.startsWith('video/'));
    if (files.length) uploadFiles(files);
  };

  const handleDelete = async (video) => {
    if (!confirm('Delete this video?')) return;
    await deleteDoc(doc(db, 'videos', video.id));
    if (video.storagePath) {
      try { await deleteObject(ref(storage, video.storagePath)); } catch {}
    }
    toast.success('Deleted');
  };

  return (
    <div className="space-y-6">
      {/* Upload Box */}
      <div className="glass rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-playfair text-white font-semibold text-lg">Upload Videos</h3>
        </div>

        {/* Drop Zone */}
        <label
          onDragOver={e => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          className="block cursor-pointer"
        >
          <motion.div
            animate={{ borderColor: dragging ? 'rgba(244,63,94,0.7)' : 'rgba(255,255,255,0.1)' }}
            className="border-2 border-dashed rounded-xl p-10 text-center transition-colors"
            style={{ background: dragging ? 'rgba(244,63,94,0.04)' : 'transparent' }}
          >
            <Upload size={32} className="text-white/20 mx-auto mb-3" />
            <p className="text-white/50 text-sm">Drag & drop videos here, or click to browse</p>
            <p className="text-white/20 text-xs mt-1">MP4, MOV, WebM — multiple files OK</p>
          </motion.div>
          <input
            ref={fileRef}
            type="file"
            accept="video/*"
            multiple
            className="hidden"
            onChange={e => uploadFiles(e.target.files)}
          />
        </label>

        {/* Upload Queue */}
        {queue.length > 0 && (
          <div className="divide-y divide-white/5">
            {queue.map(item => <UploadItem key={item.id} item={item} />)}
          </div>
        )}
      </div>

      {/* Video Grid */}
      <div>
        <h3 className="font-playfair text-white font-semibold text-base mb-3">
          All Videos ({videos.length})
        </h3>
        {videos.length === 0 ? (
          <div className="text-center py-12 glass rounded-2xl">
            <Video size={36} className="text-white/10 mx-auto mb-2" />
            <p className="text-white/30 text-sm">No videos yet — upload some above!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <AnimatePresence>
              {videos.map(video => (
                <motion.div
                  key={video.id}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 20 }}
                  className="group relative rounded-2xl overflow-hidden glass"
                >
                  {/* Video preview */}
                  <div className="relative aspect-video bg-black">
                    <video
                      src={video.url}
                      preload="metadata"
                      muted
                      playsInline
                      className="w-full h-full object-cover pointer-events-none"
                      onLoadedMetadata={e => { e.target.currentTime = 1; }}
                    />
                    {/* Delete button */}
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => handleDelete(video)}
                        className="w-11 h-11 rounded-full bg-rose-500/90 flex items-center justify-center text-white shadow-lg"
                      >
                        <Trash2 size={18} />
                      </motion.button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Admin Page ──────────────────────────────────────────────────────────────
export default function Admin() {
  const [activeTab, setActiveTab] = useState('photos');

  return (
    <div className="min-h-screen">
      <Navbar />

      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center gap-3 mb-1">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #be4bf0, #f43f5e)' }}>
              <span className="text-lg">⚙️</span>
            </div>
            <div>
              <h1 className="font-playfair text-3xl font-bold text-white">Admin Panel</h1>
              <p className="text-white/40 text-sm">Upload & manage the gallery</p>
            </div>
          </div>
        </motion.div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          {TABS.map(({ id, label, icon: Icon, color }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium transition-all ${
                activeTab === id ? 'text-white shadow-lg' : 'glass text-white/50 hover:text-white'
              }`}
              style={activeTab === id ? {
                background: `linear-gradient(135deg, ${color}, ${color}cc)`,
                boxShadow: `0 4px 15px ${color}55`,
              } : {}}
            >
              <Icon size={15} />
              {label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
        >
          {activeTab === 'photos' && <PhotosTab />}
          {activeTab === 'videos' && <VideosTab />}
        </motion.div>
      </div>
    </div>
  );
}
