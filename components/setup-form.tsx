"use client";

import { useState } from "react";
import { setupVault } from "@/app/actions/vault";
import { motion } from "framer-motion";
import { Lock, ArrowRight, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

export function SetupForm() {
    const [password, setPassword] = useState("");
    const [confirm, setConfirm] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const router = useRouter();

    const handleSetup = async (e: React.FormEvent) => {
        e.preventDefault();
        if (password !== confirm) {
            setError("Les mots de passe ne correspondent pas");
            return;
        }
        if (password.length < 8) {
            setError("Le mot de passe doit faire au moins 8 caractères");
            return;
        }

        setLoading(true);
        setError("");

        const res = await setupVault(password);
        if (res.success) {
            router.refresh(); // Reload to check status
        } else {
            setError(res.error || "Erreur inconnue");
            setLoading(false);
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full max-w-md p-8 glass rounded-2xl shadow-2xl space-y-6"
        >
            <div className="text-center space-y-2">
                <div className="h-16 w-16 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Lock className="w-8 h-8 text-primary" />
                </div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-white to-white/60 bg-clip-text text-transparent">
                    CoperVault
                </h1>
                <p className="text-zinc-400">Configurez votre coffre-fort local sécurisé.</p>
            </div>

            <form onSubmit={handleSetup} className="space-y-4">
                <div className="space-y-2">
                    <label className="text-sm font-medium text-zinc-300">Mot de passe Maître</label>
                    <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full bg-zinc-950/50 border border-zinc-800 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-primary/50 outline-none transition-all placeholder:text-zinc-600"
                        placeholder="••••••••••••"
                    />
                </div>
                <div className="space-y-2">
                    <label className="text-sm font-medium text-zinc-300">Confirmer</label>
                    <input
                        type="password"
                        value={confirm}
                        onChange={(e) => setConfirm(e.target.value)}
                        className="w-full bg-zinc-950/50 border border-zinc-800 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-primary/50 outline-none transition-all placeholder:text-zinc-600"
                        placeholder="••••••••••••"
                    />
                </div>

                {error && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        className="text-red-400 text-sm text-center bg-red-500/10 p-2 rounded"
                    >
                        {error}
                    </motion.div>
                )}

                <button
                    type="submit"
                    disabled={loading}
                    className={cn(
                        "w-full bg-gradient-to-r from-primary to-violet-600 hover:from-primary/90 hover:to-violet-600/90 text-white font-semibold py-3 rounded-lg transition-all flex items-center justify-center gap-2",
                        loading && "opacity-70 cursor-not-allowed"
                    )}
                >
                    {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Initialiser le Vault"}
                    {!loading && <ArrowRight className="w-4 h-4" />}
                </button>
            </form>

            <div className="text-center text-xs text-zinc-500">
                <p>Zero-Knowledge Encryption</p>
                <p>Vos clés ne quittent jamais cet appareil.</p>
            </div>
        </motion.div>
    );
}
