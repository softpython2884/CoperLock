"use client";

import { useState } from "react";
import { unlockVault } from "@/app/actions/vault";
import { motion } from "framer-motion";
import { LockOpen, Loader2, ArrowRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

export function UnlockForm() {
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const router = useRouter();

    const handleUnlock = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        const res = await unlockVault(password);
        if (res.success) {
            router.refresh();
            router.push("/dashboard");
        } else {
            setError(res.error || "Mot de passe incorrect");
            setLoading(false);
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-md p-8 glass rounded-2xl shadow-2xl space-y-6"
        >
            <div className="text-center space-y-2">
                <div className="h-16 w-16 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                    <LockOpen className="w-8 h-8 text-emerald-500" />
                </div>
                <h1 className="text-2xl font-bold text-white">
                    Bienvenue
                </h1>
                <p className="text-zinc-400">Entrez votre clé maître pour déchiffrer.</p>
            </div>

            <form onSubmit={handleUnlock} className="space-y-4">
                <div className="space-y-2">
                    <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full bg-zinc-950/50 border border-zinc-800 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-emerald-500/50 outline-none transition-all placeholder:text-zinc-600 text-center tracking-widest"
                        placeholder="••••••••••••"
                        autoFocus
                    />
                </div>

                {error && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="text-red-400 text-sm text-center"
                    >
                        {error}
                    </motion.div>
                )}

                <button
                    type="submit"
                    disabled={loading}
                    className={cn(
                        "w-full bg-zinc-800 hover:bg-zinc-700 text-white font-medium py-3 rounded-lg transition-all flex items-center justify-center gap-2 border border-white/5",
                        loading && "opacity-70 cursor-not-allowed"
                    )}
                >
                    {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Déverrouiller"}
                </button>
            </form>
        </motion.div>
    );
}
