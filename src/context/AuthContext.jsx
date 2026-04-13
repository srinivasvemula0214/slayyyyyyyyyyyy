import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db } from '../firebase/firebase';
import { MEMBERS } from '../data/members';

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [member, setMember] = useState(null);
  const [profilePhoto, setProfilePhoto] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        setUser(firebaseUser);
        const found = MEMBERS.find(
          (m) => m.email.toLowerCase() === firebaseUser.email?.toLowerCase()
        );
        setMember(found || null);
        // Load profile photo from Firestore
        if (found) {
          try {
            const snap = await getDoc(doc(db, 'profiles', found.id));
            if (snap.exists()) setProfilePhoto(snap.data().photoURL || null);
            else setProfilePhoto(null);
          } catch { setProfilePhoto(null); }
        }
      } else {
        setUser(null);
        setMember(null);
        setProfilePhoto(null);
      }
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  // Google Sign-In with email whitelist check
  const loginWithGoogle = async () => {
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    const result = await signInWithPopup(auth, provider);
    const email = result.user.email?.toLowerCase();
    const found = MEMBERS.find((m) => m.email.toLowerCase() === email);
    if (!found) {
      await signOut(auth);
      throw new Error('🚫 This email is not part of the Slay Memories group!');
    }
    setMember(found);
    // Load profile photo
    try {
      const snap = await getDoc(doc(db, 'profiles', found.id));
      if (snap.exists()) setProfilePhoto(snap.data().photoURL || null);
    } catch {}
    return found;
  };

  const logout = async () => {
    await signOut(auth);
    setMember(null);
    setUser(null);
    setProfilePhoto(null);
  };

  const updateProfilePhoto = async (base64) => {
    if (!member) return;
    await setDoc(doc(db, 'profiles', member.id), { photoURL: base64 }, { merge: true });
    setProfilePhoto(base64);
  };

  const isAdmin = member?.isAdmin === true;

  return (
    <AuthContext.Provider value={{
      user,
      member,
      profilePhoto,
      loading,
      loginWithGoogle,
      logout,
      updateProfilePhoto,
      isAdmin,
    }}>
      {children}
    </AuthContext.Provider>
  );
};
