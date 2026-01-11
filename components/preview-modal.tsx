"use client";

import { FileNode } from "@/lib/db";
import { X, ExternalLink, Download } from "lucide-react";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface PreviewModalProps {
    file: FileNode | null;
    onClose: () => void;
}

export function PreviewModal({ file, onClose }: PreviewModalProps) {
    // 1. All Hooks must be top-level
    const [loading, setLoading] = useState(true);
    const [textContent, setTextContent] = useState<string | null>(null);

    // 2. Computed Values
    const previewUrl = file ? `/api/file?fileId=${file.id}&preview=true` : "";

    const extension = file?.name?.split('.').pop()?.toLowerCase() || "";
    const mimeType = file?.mimeType || "";

    const isImage = mimeType.startsWith("image/") || ["png", "jpg", "jpeg", "gif", "webp", "svg", "bmp"].includes(extension);
    const isVideo = mimeType.startsWith("video/") || ["mp4", "webm", "mkv", "mov"].includes(extension);
    const isAudio = mimeType.startsWith("audio/") || ["mp3", "wav", "ogg"].includes(extension);
    const isPdf = mimeType === "application/pdf" || extension === "pdf";
    const isHtml = mimeType === "text/html" || extension === "html" || extension === "htm";

    const isCode = ["js", "ts", "tsx", "jsx", "css", "json", "md", "txt", "py", "rs", "go", "java", "c", "cpp", "h", "sh", "yml", "yaml", "xml", "env"].includes(extension) || mimeType.startsWith("text/");

    // 3. Effects
    useEffect(() => {
        if (file) {
            setLoading(true);
            setTextContent(null); // Reset text content on file change
        }
    }, [file]);

    useEffect(() => {
        if (file && isCode && !isHtml && previewUrl) {
            fetch(previewUrl)
                .then(res => res.text())
                .then(text => setTextContent(text))
                .catch(err => console.error("Failed to load text", err))
                .finally(() => setLoading(false));
        }
    }, [file, isCode, isHtml, previewUrl]);

    // 4. Render Guard
    if (!file) return null;

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 backdrop-blur-md">
                {/* Toolbar */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="absolute top-0 left-0 right-0 p-4 flex items-center justify-between z-50 bg-gradient-to-b from-black/80 to-transparent"
                >
                    <div className="text-white">
                        <h3 className="font-semibold text-lg">{file.name}</h3>
                        <p className="text-xs text-zinc-400">{file.mimeType} • {(file.size / 1024 / 1024).toFixed(2)} MB</p>
                    </div>

                    <div className="flex items-center gap-3">
                        <a
                            href={previewUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
                            title="Ouvrir dans un nouvel onglet"
                        >
                            <ExternalLink className="w-5 h-5" />
                        </a>
                        <a
                            href={`/api/file?fileId=${file.id}`}
                            download
                            className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
                            title="Télécharger"
                        >
                            <Download className="w-5 h-5" />
                        </a>
                        <button
                            onClick={onClose}
                            className="p-2 rounded-full bg-red-500/20 hover:bg-red-500/40 text-red-200 transition-colors"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>
                </motion.div>

                {/* Content */}
                <div className="w-full h-full flex items-center justify-center p-8 pt-20 overflow-hidden">
                    {isImage && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                            src={previewUrl}
                            alt={file.name}
                            className="max-h-full max-w-full object-contain rounded-lg shadow-2xl"
                            onLoad={() => setLoading(false)}
                        />
                    )}

                    {isVideo && (
                        <video
                            src={previewUrl}
                            controls
                            autoPlay
                            className="max-h-full max-w-full rounded-lg shadow-2xl"
                            onLoadedData={() => setLoading(false)}
                        />
                    )}

                    {isAudio && (
                        <div className="bg-zinc-900 p-8 rounded-2xl flex flex-col items-center gap-4 border border-white/5">
                            <div className="w-32 h-32 rounded-full bg-secondary flex items-center justify-center animate-pulse">
                                <div className="w-full h-1 bg-primary" />
                            </div>
                            <audio
                                src={previewUrl}
                                controls
                                autoPlay
                                className=""
                                onLoadedData={() => setLoading(false)}
                            />
                        </div>
                    )}

                    {(isPdf || isHtml) && (
                        <iframe
                            src={previewUrl + "#toolbar=0"}
                            className="w-full h-full max-w-6xl rounded-lg bg-zinc-900 border border-white/10"
                            onLoad={() => setLoading(false)}
                        />
                    )}

                    {isCode && !isHtml && (
                        <div className="w-full h-full max-w-6xl bg-zinc-900/50 rounded-lg border border-white/10 p-4 overflow-auto">
                            {textContent ? (
                                <pre className="font-mono text-sm text-zinc-300 whitespace-pre-wrap break-all">
                                    {textContent}
                                </pre>
                            ) : (
                                <div className="flex items-center justify-center h-full text-zinc-500">
                                    Chargement du texte...
                                </div>
                            )}
                        </div>
                    )}

                    {!isImage && !isVideo && !isPdf && !isAudio && !isHtml && !isCode && (
                        <div className="text-center p-8 bg-zinc-900 rounded-xl border border-white/10">
                            <p className="text-zinc-400 mb-4">Ce type de fichier ne peut pas être prévisualisé directement.</p>
                            <a
                                href={`/api/file?fileId=${file.id}`}
                                className="px-4 py-2 bg-primary text-white rounded-lg inline-block"
                            >
                                Télécharger pour voir
                            </a>
                        </div>
                    )}
                </div>
            </div>
        </AnimatePresence>
    );
}
