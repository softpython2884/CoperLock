"use client";

import { useState } from "react";
import { Lock, Loader2, KeyRound } from "lucide-react";
import { useRouter } from "next/navigation";
import { verifySpacePassword } from "@/app/actions/space-auth";
import Link from "next/link";

export function SpaceUnlockForm({ spaceId, name }: { spaceId: string, name: string }) {
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const router = useRouter();

    const handleUnlock = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        try {
            const result = await verifySpacePassword(spaceId, password);
            if (result.success) {
                router.refresh(); // Reload to bypass guard
            } else {
                setError(result.error || "Mot de passe incorrect");
            }
        } catch (e) {
            setError("Erreur inconnue");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-col items-center justify-center flex-1 h-[calc(100vh-200px)]">
            <div className="w-full max-w-md p-8 glass rounded-2xl border border-white/10 flex flex-col items-center gap-6">
                <div className="p-4 bg-primary/20 rounded-full">
                    <Lock className="w-8 h-8 text-primary" />
                </div>

                <div className="text-center">
                    <h1 className="text-2xl font-bold text-white mb-2">Espace Verrouillé</h1>
                    <p className="text-zinc-400">Entrez le mot de passe pour accéder à <span className="text-white font-medium">{name}</span></p>
                </div>

                <form onSubmit={handleUnlock} className="w-full space-y-4">
                    <div className="relative">
                        <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500" />
                        <input
                            type="password"
                            placeholder="Mot de passe"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full bg-zinc-950/50 border border-zinc-800 rounded-lg pl-10 pr-4 py-3 text-white outline-none focus:ring-1 focus:ring-primary transition-all"
                            autoFocus
                        />
                    </div>

                    {error && (
                        <p className="text-sm text-red-400 bg-red-400/10 p-2 rounded-lg text-center">
                            {error}
                        </p>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-3 px-4 bg-primary hover:bg-primary/90 text-white font-medium rounded-lg flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
                    >
                        {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                        Déverrouiller
                    </button>

                    <Link href="/dashboard" className="block text-center text-sm text-zinc-500 hover:text-white transition-colors">
                        Retour au tableau de bord
                    </Link>
                </form>
            </div>
        </div>
    );
}
