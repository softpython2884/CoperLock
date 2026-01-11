import Link from "next/link";
import { FileQuestion, ArrowLeft } from "lucide-react";

export default function NotFound() {
    return (
        <div className="flex h-screen w-full flex-col items-center justify-center bg-zinc-950 text-white relative overflow-hidden">
            <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-primary/10 rounded-full blur-[120px]" />

            <div className="relative z-10 text-center space-y-6">
                <div className="mx-auto w-24 h-24 bg-zinc-900 rounded-full flex items-center justify-center border border-white/5 shadow-2xl">
                    <FileQuestion className="w-10 h-10 text-zinc-500" />
                </div>

                <div className="space-y-2">
                    <h1 className="text-4xl font-bold bg-gradient-to-br from-white to-zinc-600 bg-clip-text text-transparent">404</h1>
                    <h2 className="text-xl font-medium text-zinc-300">Ressource Introuvable</h2>
                    <p className="text-zinc-500 max-w-sm mx-auto">
                        Le fichier ou le dossier que vous cherchez n'existe pas ou est chiffré dans une autre dimension.
                    </p>
                </div>

                <Link
                    href="/dashboard"
                    className="inline-flex items-center gap-2 px-6 py-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-full transition-all hover:scale-105"
                >
                    <ArrowLeft className="w-4 h-4" />
                    Retour au Vault
                </Link>
            </div>
        </div>
    );
}
