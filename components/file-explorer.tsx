"use client";

import { FileNode } from "@/lib/db";
import { useState } from "react";
import { File, Folder, Download, Trash, Upload, Grid, List as ListIcon, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { CreateFolderDialog } from "./create-folder-dialog";
import { deleteItem } from "@/app/actions/files";
import { PreviewModal } from "./preview-modal";

interface FileExplorerProps {
    files: FileNode[];
    spaceId: string;
    parentId: string; // The ID of the current folder
}

export function FileExplorer({ files, spaceId, parentId }: FileExplorerProps) {
    const [view, setView] = useState<"grid" | "list">("grid");
    const [isDragging, setIsDragging] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [previewFile, setPreviewFile] = useState<FileNode | null>(null);
    const router = useRouter();

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = () => {
        setIsDragging(false);
    };

    const handleDrop = async (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);

        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            setUploading(true);
            await uploadFiles(e.dataTransfer.files);
            setUploading(false);
            router.refresh();
        }
    };

    const uploadFiles = async (fileList: FileList) => {
        for (let i = 0; i < fileList.length; i++) {
            const file = fileList[i];
            // Stream upload via API
            const params = new URLSearchParams({
                spaceId,
                parentId,
                filename: file.name
            });

            await fetch(`/api/file?${params.toString()}`, {
                method: "POST",
                body: file // Browser handles streaming
            });
        }
    };

    const handleDownload = (file: FileNode, e: React.MouseEvent) => {
        e.stopPropagation();
        e.preventDefault();
        // Trigger download
        const url = `/api/file?fileId=${file.id}`;
        window.open(url, '_blank');
    };

    const handleDelete = async (id: string, e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (confirm("Supprimer cet élément ?")) {
            await deleteItem(id);
            router.refresh();
        }
    };

    const handlePreview = (file: FileNode, e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (file.type === "file") {
            setPreviewFile(file);
        }
    };

    return (
        <div
            className="flex-1 min-h-[500px]"
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
        >
            <PreviewModal file={previewFile} onClose={() => setPreviewFile(null)} />

            {/* Toolbar */}
            <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-medium text-zinc-300">Fichiers ({files.length})</h2>
                <div className="flex items-center gap-3">
                    <CreateFolderDialog parentId={parentId} />
                    <div className="flex gap-2 bg-zinc-900 border border-white/5 p-1 rounded-lg">
                        <button
                            onClick={() => setView("grid")}
                            className={cn("p-2 rounded-md transition-all", view === "grid" ? "bg-white/10 text-white" : "text-zinc-500 hover:text-white")}
                        >
                            <Grid className="w-4 h-4" />
                        </button>
                        <button
                            onClick={() => setView("list")}
                            className={cn("p-2 rounded-md transition-all", view === "list" ? "bg-white/10 text-white" : "text-zinc-500 hover:text-white")}
                        >
                            <ListIcon className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            </div>

            {isDragging && (
                <div className="absolute inset-0 z-50 bg-primary/20 backdrop-blur-sm border-2 border-primary border-dashed rounded-xl flex items-center justify-center pointer-events-none">
                    <div className="bg-zinc-900 p-4 rounded-xl flex items-center gap-3">
                        <Upload className="w-6 h-6 text-primary animate-bounce" />
                        <span className="font-bold text-white">Déposer pour chiffrer & uploader</span>
                    </div>
                </div>
            )}

            {uploading && (
                <div className="mb-4 p-4 bg-primary/10 border border-primary/20 rounded-lg flex items-center gap-3 text-primary animate-pulse">
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Chiffrement et Upload en cours...</span>
                </div>
            )}

            {files.length === 0 && !uploading && (
                <div className="flex flex-col items-center justify-center py-20 text-zinc-500 border-2 border-dashed border-white/5 rounded-xl bg-white/5">
                    <Upload className="w-12 h-12 mb-4 opacity-50" />
                    <p>Glissez des fichiers ici pour commencer</p>
                </div>
            )}

            {view === "grid" ? (
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
                    {files.map(file => (
                        <div
                            key={file.id}
                            className="group block cursor-pointer"
                            onClick={(e) => file.type === "file" ? handlePreview(file, e) : router.push(`/dashboard/${spaceId}/${file.id}`)}
                        >
                            <motion.div
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="bg-zinc-900/50 hover:bg-zinc-800 border border-white/5 hover:border-primary/50 rounded-xl p-4 transition-all hover:shadow-2xl aspect-square flex flex-col items-center justify-center relative gap-3 group"
                            >
                                {file.type === "folder" ? (
                                    <Folder className="w-12 h-12 text-blue-400 fill-blue-400/20" />
                                ) : (
                                    <File className="w-12 h-12 text-zinc-400" />
                                )}
                                <span className="text-sm font-medium text-center truncate w-full px-2">{file.name}</span>

                                {file.type === "file" && (
                                    <button
                                        onClick={(e) => handleDownload(file, e)}
                                        className="absolute top-2 right-2 p-2 bg-zinc-900 rounded-full opacity-0 group-hover:opacity-100 border border-white/10 hover:text-emerald-400 transition-all z-10"
                                    >
                                        <Download className="w-4 h-4" />
                                    </button>
                                )}
                                <button
                                    onClick={(e) => handleDelete(file.id, e)}
                                    className="absolute top-2 left-2 p-2 bg-zinc-900 rounded-full opacity-0 group-hover:opacity-100 border border-white/10 hover:text-red-400 transition-all z-10"
                                >
                                    <Trash className="w-4 h-4" />
                                </button>
                            </motion.div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="space-y-2">
                    {files.map(file => (
                        <div key={file.id}
                            className="flex items-center justify-between p-3 bg-white/5 rounded-lg hover:bg-white/10 transition-colors group cursor-pointer"
                            onClick={(e) => file.type === "file" ? handlePreview(file, e) : router.push(`/dashboard/${spaceId}/${file.id}`)}
                        >
                            <div className="flex items-center gap-3">
                                {file.type === "folder" ? <Folder className="w-5 h-5 text-blue-400" /> : <File className="w-5 h-5 text-zinc-400" />}
                                <span className="text-sm font-medium">{file.name}</span>
                            </div>
                            <div className="flex items-center gap-4">
                                <div className="text-xs text-zinc-500">
                                    {file.type === "file" ? (file.size / 1024 / 1024).toFixed(2) + " MB" : ""}
                                </div>
                                <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                    {file.type === "file" && (
                                        <button onClick={(e) => handleDownload(file, e as any)} className="p-2 hover:text-emerald-400">
                                            <Download className="w-4 h-4" />
                                        </button>
                                    )}
                                    <button onClick={(e) => handleDelete(file.id, e)} className="p-2 hover:text-red-400">
                                        <Trash className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
