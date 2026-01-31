import { signOut } from "firebase/auth";
import { auth } from "./firebase";

export default function Header({ user }) {
  return (
    <div className="p-4 bg-black text-white flex justify-between items-center border-b border-gray-800">

      <div className="flex items-center gap-4">
        <img
          src={
            user?.photoURL ||
            "https://ui-avatars.com/api/?name=User&background=222&color=fff"
          }
          alt="profile"
          className="w-12 h-12 rounded-full border border-indigo-500 object-cover"
        />

        <div>
          <h2 className="font-bold">{user.displayName}</h2>
          <p className="text-xs text-gray-400">{user.email}</p>
        </div>
      </div>

      <button
        onClick={() => signOut(auth)}
        className="bg-red-500 hover:bg-red-600 px-4 py-2 rounded"
      >
        Logout
      </button>
    </div>
  );
}
