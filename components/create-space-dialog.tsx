"use client";

import { useState } from "react";
import { createSpace } from "@/app/actions/files";
import { Plus, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";

export function CreateSpaceDialog() {
    const [isOpen, setIsOpen] = useState(false);
    const [name, setName] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!name.trim()) return;
        setLoading(true);
        await createSpace(name, password || undefined);
        setLoading(false);
        setIsOpen(false);
        setName("");
        setPassword("");
        router.refresh();
    };

    return (
        <>
            <button
                onClick={() => setIsOpen(true)}
                className="group relative flex flex-col items-center justify-center p-6 glass rounded-xl border border-white/5 border-dashed hover:border-primary/50 hover:bg-white/5 transition-all cursor-pointer h-full min-h-[140px]"
            >
                <div className="bg-primary/20 p-3 rounded-full mb-3 group-hover:scale-110 transition-transform">
                    <Plus className="w-6 h-6 text-primary" />
                </div>
                <span className="font-medium text-zinc-300 group-hover:text-white transition-colors">Créer un Espace</span>
            </button>

            <AnimatePresence>
                {isOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="bg-zinc-900 border border-white/10 rounded-xl p-6 w-full max-w-sm shadow-2xl"
                        >
                            <h3 className="text-lg font-bold text-white mb-4">Nouvel Espace</h3>
                            <form onSubmit={handleCreate} className="space-y-4">
                                <input
                                    type="text"
                                    placeholder="Nom de l'espace (ex: Documents)"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    autoFocus
                                    className="w-full bg-zinc-950/50 border border-zinc-800 rounded-lg px-4 py-2 text-white outline-none focus:ring-1 focus:ring-primary"
                                />
                                <input
                                    type="password"
                                    placeholder="Mot de passe (Optionnel)"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full bg-zinc-950/50 border border-zinc-800 rounded-lg px-4 py-2 text-white outline-none focus:ring-1 focus:ring-primary"
                                />
                                <p className="text-xs text-zinc-500">Laisser vide pour un espace public (si le vault est déverrouillé).</p>
                                <div className="flex gap-2 justify-end">
                                    <button
                                        type="button"
                                        onClick={() => setIsOpen(false)}
                                        className="px-4 py-2 text-sm font-medium text-zinc-400 hover:text-white"
                                    >
                                        Annuler
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="px-4 py-2 text-sm font-medium bg-primary hover:bg-primary/90 text-white rounded-lg flex items-center gap-2"
                                    >
                                        {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                                        Créer
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </>
    );
}
