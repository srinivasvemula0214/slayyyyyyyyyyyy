import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ZoomIn, ChevronLeft, ChevronRight, Image as ImageIcon, Camera } from 'lucide-react';
import { collection, query, orderBy, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase/firebase';
import Navbar from '../components/Navbar';
import { LOCAL_PHOTOS } from '../data/localMedia';



export default function PhotoGallery() {
  const [photos, setPhotos] = useState([]);
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, 'photos'), orderBy('uploadedAt', 'desc'));
    const unsub = onSnapshot(q, snap => {
      setPhotos(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      setLoading(false);
    }, () => setLoading(false));
    return unsub;
  }, []);

  // Merge Firebase photos with local static photos
  const fbIds = new Set(photos.map(p => p.id));
  const filtered = [...photos, ...LOCAL_PHOTOS.filter(p => !fbIds.has(p.id))];
  const lightboxPhoto = lightboxIndex !== null ? filtered[lightboxIndex] : null;

  const prev = () => setLightboxIndex(i => (i > 0 ? i - 1 : filtered.length - 1));
  const next = () => setLightboxIndex(i => (i < filtered.length - 1 ? i + 1 : 0));

  useEffect(() => {
    const handleKey = (e) => {
      if (lightboxIndex === null) return;
      if (e.key === 'ArrowLeft') prev();
      if (e.key === 'ArrowRight') next();
      if (e.key === 'Escape') setLightboxIndex(null);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [lightboxIndex, filtered.length]);

  return (
    <div className="min-h-screen">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-10"
        >
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl mb-4"
            style={{ background: 'linear-gradient(135deg, #be4bf0, #f43f5e)' }}>
            <Camera size={26} className="text-white" />
          </div>
          <h1 className="font-playfair text-4xl md:text-5xl font-bold text-white mb-2">
            Photo Gallery
          </h1>
          <p className="text-white/40 font-inter text-sm">Every picture tells a story ✨</p>
        </motion.div>

        {/* Drive Button */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="flex justify-center mb-8"
        >
          <motion.a
            href="https://drive.google.com/drive/folders/1mT61mhEdZUgyUcZ_UwyCLksdoEbMhpQW?usp=drive_link"
            target="_blank"
            rel="noopener noreferrer"
            whileHover={{ scale: 1.05, y: -2 }}
            whileTap={{ scale: 0.97 }}
            className="inline-flex items-center gap-2.5 px-6 py-3 rounded-2xl text-sm font-semibold text-white shadow-lg transition-shadow"
            style={{
              background: 'linear-gradient(135deg, #be4bf0, #f43f5e)',
              boxShadow: '0 4px 24px rgba(190,75,240,0.35)',
            }}
          >
            <svg width="18" height="18" viewBox="0 0 87.3 78" xmlns="http://www.w3.org/2000/svg" fill="white">
              <path d="m6.6 66.85 3.85 6.65c.8 1.4 1.95 2.5 3.3 3.3l13.75-23.8h-27.5c0 1.55.4 3.1 1.2 4.5z"/>
              <path d="m43.65 25-13.75-23.8c-1.35.8-2.5 1.9-3.3 3.3l-25.4 44a9.06 9.06 0 0 0 -1.2 4.5h27.5z"/>
              <path d="m73.55 76.8c1.35-.8 2.5-1.9 3.3-3.3l1.6-2.75 7.65-13.25c.8-1.4 1.2-2.95 1.2-4.5h-27.502l5.852 11.5z"/>
              <path d="m43.65 25 13.75-23.8c-1.35-.8-2.9-1.2-4.5-1.2h-18.5c-1.6 0-3.15.45-4.5 1.2z"/>
              <path d="m59.8 53h-32.3l-13.75 23.8c1.35.8 2.9 1.2 4.5 1.2h50.8c1.6 0 3.15-.45 4.5-1.2z"/>
              <path d="m73.4 26.15-12.7-22c-.8-1.4-1.95-2.5-3.3-3.3l-13.75 23.8 16.15 28h27.45c0-1.55-.4-3.1-1.2-4.5z"/>
            </svg>
            Click here to open Slayy Photos Drive
          </motion.a>
        </motion.div>
        {/* Gallery Grid */}
        {loading ? (
          <div className="text-center py-24">
            <div className="w-10 h-10 border-2 border-white/10 border-t-purple-500 rounded-full animate-spin mx-auto mb-4" />
            <p className="text-white/30 text-sm">Loading memories...</p>
          </div>
        ) : filtered.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-24"
          >
            <ImageIcon size={48} className="text-white/10 mx-auto mb-4" />
            <p className="text-white/30 text-lg font-playfair">No photos yet</p>
            <p className="text-white/20 text-sm mt-1">Add some via the Admin Panel 📸</p>
          </motion.div>
        ) : (
          <motion.div
            layout
            className="columns-2 sm:columns-3 lg:columns-4 gap-3 space-y-3"
          >
            {filtered.map((photo, index) => (
              <motion.div
                key={photo.id}
                layout
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ duration: 0.4, delay: index * 0.04 }}
                className="group relative break-inside-avoid rounded-2xl overflow-hidden cursor-pointer mb-3"
                onClick={() => setLightboxIndex(index)}
              >
                <img
                  src={photo.url}
                  alt={photo.caption || 'Memory'}
                  className="w-full h-auto object-cover transition-transform duration-500 group-hover:scale-110"
                  loading="lazy"
                />
                {/* Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <div className="absolute top-3 right-3">
                    <ZoomIn size={16} className="text-white/80" />
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {lightboxPhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center"
            style={{ background: 'rgba(5,3,12,0.95)', backdropFilter: 'blur(20px)' }}
          >
            {/* Close */}
            <button
              onClick={() => setLightboxIndex(null)}
              className="absolute top-5 right-5 w-10 h-10 rounded-full glass flex items-center justify-center text-white/70 hover:text-white transition-colors z-10"
            >
              <X size={20} />
            </button>

            {/* Nav buttons */}
            <button onClick={prev}
              className="absolute left-4 w-10 h-10 rounded-full glass flex items-center justify-center text-white/70 hover:text-white transition-colors z-10">
              <ChevronLeft size={22} />
            </button>
            <button onClick={next}
              className="absolute right-4 w-10 h-10 rounded-full glass flex items-center justify-center text-white/70 hover:text-white transition-colors z-10">
              <ChevronRight size={22} />
            </button>

            {/* Image */}
            <motion.div
              key={lightboxPhoto.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.25 }}
              className="max-w-4xl max-h-[85vh] mx-12 flex flex-col items-center gap-4"
            >
              <img
                src={lightboxPhoto.url}
                alt={lightboxPhoto.caption || 'Memory'}
                className="max-h-[70vh] max-w-full rounded-2xl object-contain shadow-2xl"
              />
              <p className="text-white/30 text-xs">{lightboxIndex + 1} / {filtered.length}</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
