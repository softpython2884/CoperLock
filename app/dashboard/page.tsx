import { getVaultStatus } from "@/app/actions/vault";
import { listSpaces } from "@/app/actions/files";
import { redirect } from "next/navigation";
import { CreateSpaceDialog } from "@/components/create-space-dialog";
import { Folder } from "lucide-react";
import Link from "next/link";

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
    const status = await getVaultStatus();

    if (!status.isUnlocked) {
        redirect("/");
    }

    const spaces = await listSpaces();

    return (
        <div className="p-8">
            <h1 className="text-3xl font-bold bg-gradient-to-r from-white to-zinc-400 bg-clip-text text-transparent">
                Mon Espace Secure
            </h1>
            <p className="text-zinc-500 mt-2">
                Sélectionnez un espace pour voir vos fichiers chiffrés.
            </p>

            {/* Grid of Spaces */}
            <div className="mt-8 grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {spaces.map((space) => (
                    <Link key={space.id} href={`/dashboard/${space.id}`}>
                        <div className="p-6 glass rounded-xl border border-white/5 hover:border-primary/50 transition-all cursor-pointer group h-full flex flex-col justify-between hover:bg-white/5">
                            <div>
                                <div className="w-12 h-12 rounded-lg bg-zinc-800/50 flex items-center justify-center mb-4 group-hover:text-primary transition-colors">
                                    <Folder className="w-6 h-6" />
                                </div>
                                <h3 className="text-xl font-semibold mb-1 truncate text-zinc-100">{space.name}</h3>
                                <p className="text-xs text-zinc-500">Créé le {new Date(space.createdAt).toLocaleDateString()}</p>
                            </div>
                        </div>
                    </Link>
                ))}

                <CreateSpaceDialog />
            </div>
        </div>
    );
}
