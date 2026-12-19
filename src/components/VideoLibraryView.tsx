import React, { useEffect, useState, useRef } from "react";
import {
  Video,
  Upload,
  Trash2,
  Play,
  X,
  HardDrive,
  Clock,
  Tag,
} from "lucide-react";
import {
  saveVideoRecord,
  getVideosByMachine,
  deleteVideoRecord,
  type VideoRecord,
} from "../utils/mediaDb";

interface VideoLibraryViewProps {
  machineId: string;
  machineName: string;
}

type Category = VideoRecord["category"];

const CATEGORIES: Category[] = ["SOP", "Repair", "Safety", "Handover"];

function formatSize(bytes: number): string {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export const VideoLibraryView: React.FC<VideoLibraryViewProps> = ({
  machineId,
  machineName,
}) => {
  const [videos, setVideos] = useState<VideoRecord[]>([]);
  const [filter, setFilter] = useState<"All" | Category>("All");
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<Category>("Repair");
  const [notes, setNotes] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [activeVideo, setActiveVideo] = useState<{
    record: VideoRecord;
    url: string;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadVideos = async () => {
    try {
      const list = await getVideosByMachine(machineId);
      setVideos(list);
    } catch (err) {
      console.error("Failed to load videos:", err);
    }
  };

  useEffect(() => {
    loadVideos();
    return () => {
      if (activeVideo) URL.revokeObjectURL(activeVideo.url);
    };
  }, [machineId]);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile || !title.trim() || saving) return;

    setSaving(true);
    try {
      const record: VideoRecord = {
        id: `${machineId}-${Date.now()}`,
        machineId,
        title: title.trim(),
        category,
        notes: notes.trim(),
        fileName: selectedFile.name,
        mimeType: selectedFile.type || "video/mp4",
        sizeBytes: selectedFile.size,
        blob: selectedFile,
        createdAt: new Date().toISOString(),
      };

      await saveVideoRecord(record);
      setTitle("");
      setNotes("");
      setSelectedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      await loadVideos();
    } catch (err) {
      console.error("Failed to save video:", err);
      alert("Could not save video in IndexedDB. Try a smaller clip.");
    } finally {
      setSaving(false);
    }
  };

  const handleOpenPlayer = (record: VideoRecord) => {
    if (activeVideo) URL.revokeObjectURL(activeVideo.url);
    const url = URL.createObjectURL(record.blob);
    setActiveVideo({ record, url });
  };

  const handleClosePlayer = () => {
    if (activeVideo) URL.revokeObjectURL(activeVideo.url);
    setActiveVideo(null);
  };

  const handleDelete = async (id: string) => {
    if (activeVideo?.record.id === id) handleClosePlayer();
    await deleteVideoRecord(id);
    await loadVideos();
  };

  const filteredVideos =
    filter === "All" ? videos : videos.filter((v) => v.category === filter);

  return (
    <div className="space-y-4">
      {/* Upload Form */}
      <form
        onSubmit={handleUpload}
        className="glass-panel rounded-2xl overflow-hidden"
      >
        <div className="h-1.5 w-full hazard-stripe" />
        <div className="p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#FF6B00]/12 px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#FF6B00]">
                <HardDrive className="h-3 w-3" /> IndexedDB Local Storage
              </span>
              <h3 className="mt-1 text-lg font-bold text-[#14181E]">
                Video Knowledge Library — {machineName}
              </h3>
              <p className="text-xs text-slate-600">
                Save SOP walkthroughs and repair clips locally in IndexedDB
                without hitting localStorage size limits.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Clip title (e.g., Collet Re-Torque Fix)"
              required
              className="sm:col-span-2 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#14181E] focus:border-[#FF6B00] focus:outline-none"
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as Category)}
              className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-[#14181E] focus:border-[#FF6B00] focus:outline-none cursor-pointer"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Optional operator notes or torque specs..."
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#14181E] focus:border-[#FF6B00] focus:outline-none"
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <input
              ref={fileInputRef}
              type="file"
              accept="video/*"
              onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
              className="text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-[#14181E] file:px-3 file:py-1.5 file:text-xs file:font-bold file:text-white hover:file:bg-slate-800 file:cursor-pointer"
            />

            <button
              type="submit"
              disabled={!selectedFile || !title.trim() || saving}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#FF6B00] px-4 py-2 text-xs font-bold text-white hover:bg-[#e55f00] shadow-sm disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition"
            >
              <Upload className="h-4 w-4" />
              {saving ? "Saving..." : "Save Video Clip"}
            </button>
          </div>
        </div>
      </form>

      {/* Filter & Video Grid */}
      <div className="glass-panel rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {(["All", ...CATEGORIES] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setFilter(cat)}
                className={`rounded-full px-3 py-1 text-xs font-bold cursor-pointer transition ${
                  filter === cat
                    ? "bg-[#14181E] text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
          <span className="text-xs font-bold text-slate-500">
            {filteredVideos.length}{" "}
            {filteredVideos.length === 1 ? "Clip" : "Clips"} Saved
          </span>
        </div>

        {filteredVideos.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white/60 p-8 text-center text-sm text-slate-600">
            No video clips saved for this filter yet. Upload a short repair or
            SOP clip above.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filteredVideos.map((vid) => (
              <div
                key={vid.id}
                className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm flex flex-col justify-between gap-3"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#FF6B00]/12 px-2 py-0.5 text-[10px] font-bold uppercase text-[#FF6B00]">
                      <Tag className="h-2.5 w-2.5" />
                      {vid.category}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleDelete(vid.id)}
                      title="Delete video"
                      className="rounded-lg p-1 text-slate-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <h4 className="text-sm font-extrabold text-[#14181E] leading-snug">
                    {vid.title}
                  </h4>
                  {vid.notes && (
                    <p className="text-xs text-slate-600 line-clamp-2">
                      {vid.notes}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-[10px] font-medium text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {new Date(vid.createdAt).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                      })}
                    </span>
                    <span>{formatSize(vid.sizeBytes)}</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleOpenPlayer(vid)}
                    className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#14181E] px-3 py-2 text-xs font-bold text-white hover:bg-slate-800 cursor-pointer transition"
                  >
                    <Play className="h-3.5 w-3.5 text-[#FF6B00]" />
                    Watch Clip
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Video Player Modal */}
      {activeVideo && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={handleClosePlayer}
        >
          <div
            className="w-full max-w-3xl rounded-2xl bg-[#14181E] text-white overflow-hidden shadow-2xl border border-white/10"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
              <div className="flex items-center gap-2">
                <Video className="h-4 w-4 text-[#FF6B00]" />
                <span className="text-sm font-bold">
                  {activeVideo.record.title}
                </span>
              </div>
              <button
                type="button"
                onClick={handleClosePlayer}
                className="rounded-lg p-1 text-slate-300 hover:bg-white/10 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <video
              src={activeVideo.url}
              controls
              autoPlay
              className="w-full max-h-[70vh] bg-black"
            />
            {activeVideo.record.notes && (
              <p className="px-4 py-3 text-xs text-slate-300 border-t border-white/10">
                {activeVideo.record.notes}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};