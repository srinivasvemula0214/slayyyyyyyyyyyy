import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Play, Video as VideoIcon } from 'lucide-react';
import { collection, query, orderBy, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase/firebase';
import Navbar from '../components/Navbar';

import { LOCAL_VIDEOS } from '../data/localMedia';



export default function VideoGallery() {
  const [videos, setVideos] = useState([]);
  const [activeVideo, setActiveVideo] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, 'videos'), orderBy('uploadedAt', 'desc'));
    const unsub = onSnapshot(q, snap => {
      setVideos(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      setLoading(false);
    }, () => setLoading(false));
    return unsub;
  }, []);

  // Merge Firebase videos with local static videos
  const fbIds = new Set(videos.map(v => v.id));
  const displayVideos = [...videos, ...LOCAL_VIDEOS.filter(v => !fbIds.has(v.id))];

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
            style={{ background: 'linear-gradient(135deg, #f43f5e, #fb7185)' }}>
            <VideoIcon size={26} className="text-white" />
          </div>
          <h1 className="font-playfair text-4xl md:text-5xl font-bold text-white mb-2">
            Video Gallery
          </h1>
          <p className="text-white/40 font-inter text-sm">Watch the memories come alive 🎬</p>
        </motion.div>

        {/* Drive Button */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="flex flex-col items-center gap-3 mb-8"
        >
          <motion.a
            href="https://drive.google.com/drive/folders/1XTnGNsS-YUUtSMVimpvmP3UAkBvSlIr2?usp=drive_link"
            target="_blank"
            rel="noopener noreferrer"
            whileHover={{ scale: 1.05, y: -2 }}
            whileTap={{ scale: 0.97 }}
            className="inline-flex items-center gap-2.5 px-6 py-3 rounded-2xl text-sm font-semibold text-white shadow-lg transition-shadow"
            style={{
              background: 'linear-gradient(135deg, #f43f5e, #fb7185)',
              boxShadow: '0 4px 24px rgba(244,63,94,0.35)',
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
            Click here to open Slayy Videos Drive
          </motion.a>
          <motion.a
            href="https://drive.google.com/drive/folders/1OCKxKBO14KhxPDN4ZZ6yaXj5FQIPiqav?usp=drive_link"
            target="_blank"
            rel="noopener noreferrer"
            whileHover={{ scale: 1.05, y: -2 }}
            whileTap={{ scale: 0.97 }}
            className="inline-flex items-center gap-2.5 px-6 py-3 rounded-2xl text-sm font-semibold text-white shadow-lg transition-shadow"
            style={{
              background: 'linear-gradient(135deg, #8b5cf6, #a78bfa)',
              boxShadow: '0 4px 24px rgba(139,92,246,0.35)',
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
            Click here to open Drive Two of Videos
          </motion.a>
        </motion.div>
        {loading ? (
          <div className="text-center py-24">
            <div className="w-10 h-10 border-2 border-white/10 border-t-rose-500 rounded-full animate-spin mx-auto mb-4" />
            <p className="text-white/30 text-sm">Loading videos...</p>
          </div>
        ) : displayVideos.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-24"
          >
            <VideoIcon size={48} className="text-white/10 mx-auto mb-4" />
            <p className="text-white/30 text-lg font-playfair">No videos yet</p>
            <p className="text-white/20 text-sm mt-1">Add some via the Admin Panel 🎥</p>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {displayVideos.map((video, index) => (
              <motion.div
                key={video.id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: index * 0.06 }}
                className="group glass rounded-2xl overflow-hidden cursor-pointer hover:border-white/20 transition-all duration-300"
                onClick={() => setActiveVideo(video)}
                whileHover={{ y: -4, scale: 1.01 }}
              >
                {/* Thumbnail — native video preview */}
                <div className="relative aspect-video bg-black overflow-hidden">
                  {video.thumbnail ? (
                    <img
                      src={video.thumbnail}
                      alt=""
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <video
                      src={encodeURI(video.url)}
                      preload="metadata"
                      muted
                      playsInline
                      tabIndex={-1}
                      className="w-full h-full object-cover pointer-events-none transition-transform duration-500 group-hover:scale-105"
                      onLoadedMetadata={e => { e.target.currentTime = 1; }}
                    />
                  )}
                  {/* Play button overlay */}
                  <div className="absolute inset-0 flex items-center justify-center bg-black/20 group-hover:bg-black/40 transition-colors">
                    <motion.div
                      whileHover={{ scale: 1.15 }}
                      className="w-14 h-14 rounded-full flex items-center justify-center"
                      style={{ background: 'rgba(244,63,94,0.9)', backdropFilter: 'blur(10px)' }}
                    >
                      <Play size={22} className="text-white ml-1" fill="white" />
                    </motion.div>
                  </div>
                </div>


              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Video Modal */}
      <AnimatePresence>
        {activeVideo && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4"
            style={{ background: 'rgba(5,3,12,0.95)', backdropFilter: 'blur(20px)' }}
            onClick={() => setActiveVideo(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              onClick={e => e.stopPropagation()}
              className="w-full max-w-4xl"
            >
              <div className="glass-strong rounded-3xl overflow-hidden shadow-2xl">
                {/* Player */}
                <div className="aspect-video bg-black">
                  <video
                    key={activeVideo.url}
                    src={encodeURI(activeVideo.url)}
                    controls
                    autoPlay
                    className="w-full h-full"
                    style={{ outline: 'none' }}
                  />
                </div>
                <div className="p-3 flex justify-end">
                  <button
                    onClick={() => setActiveVideo(null)}
                    className="w-9 h-9 rounded-full glass flex items-center justify-center text-white/70 hover:text-white flex-shrink-0"
                  >
                    <X size={18} />
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
