import { signInWithPopup } from "firebase/auth";
import { auth, provider } from "./firebase";

export default function Login() {
  return (
    <div className="min-h-screen bg-black flex items-center justify-center">
      <button
        onClick={() => signInWithPopup(auth, provider)}
        className="bg-indigo-600 px-6 py-3 rounded text-white font-bold"
      >
        Login with Google
      </button>
    </div>
  );
}
