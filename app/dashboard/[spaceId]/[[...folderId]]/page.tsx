import { listFiles, listSpaces } from "@/app/actions/files";
import { db } from "@/lib/db";
import { FileExplorer } from "@/components/file-explorer";
import { redirect } from "next/navigation";
import { getVaultStatus } from "@/app/actions/vault";
import Link from "next/link";
import { ChevronRight, Home } from "lucide-react";
import { cookies } from "next/headers";
import { SpaceUnlockForm } from "@/components/space-unlock-form";

export const dynamic = 'force-dynamic';

interface PageProps {
    params: Promise<{
        spaceId: string;
        folderId?: string[];
    }>;
}

export default async function SpacePage({ params }: PageProps) {
    const status = await getVaultStatus();
    if (!status.isUnlocked) redirect("/");

    const resolvedParams = await params;
    const spaceId = resolvedParams.spaceId;
    const folderPath = resolvedParams.folderId || [];
    const currentFolderId = folderPath.length > 0 ? folderPath[folderPath.length - 1] : null;

    const allSpaces = await listSpaces();
    const space = allSpaces.find(s => s.id === spaceId);

    if (!space) {
        return <div>Espace non trouvé</div>;
    }

    // Access Control Guard
    if (space.passwordHash) {
        const cookieStore = await cookies();
        const authCookie = cookieStore.get(`coper_space_${spaceId}`);

        if (authCookie?.value !== "unlocked") {
            return <SpaceUnlockForm spaceId={spaceId} name={space.name} />;
        }
    }

    // Determine root or subfolder
    const targetId = currentFolderId || space.rootId;

    const { files } = await listFiles(targetId);

    return (
        <div className="p-8 h-full flex flex-col">
            {/* Breadcrumbs */}
            <div className="flex items-center gap-2 text-sm text-zinc-500 mb-6">
                <Link href="/dashboard" className="hover:text-white transition-colors flex items-center gap-1">
                    <Home className="w-4 h-4" />
                    Espaces
                </Link>
                <ChevronRight className="w-4 h-4" />
                <Link href={`/dashboard/${spaceId}`} className="hover:text-white font-medium text-zinc-300">
                    {space.name}
                </Link>
                {/* TODO: Resolve intermediate folder names for full breadcrumb */}
                {currentFolderId && (
                    <>
                        <ChevronRight className="w-4 h-4" />
                        <span className="text-white">...</span>
                    </>
                )}
            </div>

            <div className="mb-8">
                <div className="flex items-center gap-3">
                    <h1 className="text-3xl font-bold text-white mb-1">{space.name}</h1>
                    {space.passwordHash && <span className="px-2 py-0.5 text-xs text-amber-500 bg-amber-500/10 border border-amber-500/20 rounded-full font-medium">Privé</span>}
                </div>
                <p className="text-zinc-500">Dossier sécurisé local.</p>
            </div>

            <FileExplorer
                files={files || []}
                spaceId={spaceId}
                parentId={targetId}
            />
        </div>
    );
}
