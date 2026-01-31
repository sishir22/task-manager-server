import Login from "./Login";
import Header from "./Header";
import { useEffect, useState } from "react";
import { auth, provider } from "./firebase";
import { signInWithPopup, signOut, onAuthStateChanged } from "firebase/auth";

import KanbanBoard from "./KanbanBoard";

export default function App() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => setUser(u));
    return () => unsub();
  }, []);

  const login = async () => {
    await signInWithPopup(auth, provider);
  };

  const logout = async () => {
    await signOut(auth);
  };

  // LOGIN SCREEN
  if (!user) {
    return (
      <div className="h-screen flex items-center justify-center bg-black">
        <button
          onClick={login}
          className="px-8 py-3 text-lg rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 text-white hover:scale-105 transition"
        >
          Login with Google 🚀
        </button>
      </div>
    );
  }

  // MAIN APP
  return (
    <div className="bg-black min-h-screen text-white">

      {/* PROFILE HEADER */}
      <Header user={user} />

      {/* BOARD */}
      <KanbanBoard user={user} />

    </div>
  );
}
