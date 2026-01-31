import { motion } from "framer-motion";
import { useEffect, useState } from "react";

export default function NeonCursor() {
  const [pos, setPos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const move = e => setPos({ x: e.clientX, y: e.clientY });
    window.addEventListener("mousemove", move);
    return () => window.removeEventListener("mousemove", move);
  }, []);

  return (
    <motion.div
      animate={{ x: pos.x - 10, y: pos.y - 10 }}
      transition={{ type: "spring", stiffness: 500, damping: 30 }}
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: 20,
        height: 20,
        borderRadius: "50%",
        background: "#22d3ee",
        boxShadow: "0 0 20px #22d3ee, 0 0 40px #22d3ee",
        pointerEvents: "none",
        zIndex: 999999
      }}
    />
  );
}
