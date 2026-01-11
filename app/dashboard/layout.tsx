import { Lock, FolderOpen, Settings, LogOut } from "lucide-react";
import Link from "next/link";
import { lockVault } from "@/app/actions/vault";

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="flex h-screen bg-zinc-950 text-white overflow-hidden">
            {/* Sidebar */}
            <aside className="w-64 glass border-r-0 border-r border-white/5 flex flex-col">
                <div className="p-6 flex items-center gap-3">
                    <div className="bg-primary/20 p-2 rounded-lg">
                        <Lock className="w-5 h-5 text-primary" />
                    </div>
                    <span className="font-bold text-lg tracking-tight">CoperVault</span>
                </div>

                <nav className="flex-1 px-4 space-y-1 mt-4">
                    <Link href="/dashboard" className="flex items-center gap-3 px-4 py-3 rounded-lg bg-white/5 text-primary font-medium">
                        <FolderOpen className="w-5 h-5" />
                        Mes Espaces
                    </Link>
                    <button className="w-full flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-white/5 text-zinc-400 hover:text-white transition-colors">
                        <Settings className="w-5 h-5" />
                        Paramètres
                    </button>
                </nav>

                <div className="p-4 border-t border-white/5">
                    <div className="p-4 rounded-xl bg-gradient-to-br from-zinc-900 to-black border border-white/5">
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center">
                                <span className="text-xs font-bold">ME</span>
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium truncate">Moi (Local)</p>
                                <p className="text-xs text-zinc-500">Administrateur</p>
                            </div>
                            <form action={async () => {
                                "use server";
                                await lockVault();
                            }}>
                                <button type="submit" className="text-zinc-500 hover:text-white">
                                    <LogOut className="w-4 h-4" />
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 overflow-auto relative">
                <div className="absolute inset-0 pointer-events-none">
                    <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[100px]" />
                </div>
                <div className="relative z-10 w-full min-h-screen">
                    {children}
                </div>
            </main>
        </div>
    );
}
