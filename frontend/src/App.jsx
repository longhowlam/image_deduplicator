import React, { useState, useCallback } from 'react';
import axios from 'axios';
import { Upload, Trash2, Sliders, Image as ImageIcon, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import ImageCard from './components/ImageCard';

const App = () => {
    const [files, setFiles] = useState([]);
    const [threshold, setThreshold] = useState(0.90);
    const [representativeSize, setRepresentativeSize] = useState(3);
    const [results, setResults] = useState(null);
    const [loading, setLoading] = useState(false);
    const [isDragActive, setIsDragActive] = useState(false);

    const onFileChange = (e) => {
        const selectedFiles = Array.from(e.target.files);
        setFiles(selectedFiles);
    };

    const onDrop = (e) => {
        e.preventDefault();
        setIsDragActive(false);
        const droppedFiles = Array.from(e.dataTransfer.files).filter(f => f.type.startsWith('image/'));
        setFiles(droppedFiles);
    };

    const handleDeduplicate = async () => {
        if (files.length === 0) return;
        setLoading(true);
        setResults(null);

        const formData = new FormData();
        files.forEach(file => formData.append('files', file));
        formData.append('threshold', threshold);
        formData.append('representative_size', representativeSize);

        try {
            const response = await axios.post('/deduplicate', formData);
            setResults(response.data);
        } catch (error) {
            console.error('Deduplication failed:', error);
            alert('Error processing images. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (filename) => {
        if (!window.confirm('Are you sure you want to delete this duplicate image?')) return;
        try {
            await axios.post('/delete', { filenames: [filename] });
            // Update local state
            setResults(prev => ({
                ...prev,
                duplicates: prev.duplicates.filter(d => d.filename !== filename)
            }));
        } catch (error) {
            console.error('Delete failed:', error);
        }
    };

    const stats = results ? [
        { label: 'Original', value: files.length, color: 'text-blue-400' },
        { label: 'Unique', value: results.deduplicated.length, color: 'text-emerald-400' },
        { label: 'Duplicates', value: results.duplicates.length, color: 'text-rose-400' },
        { label: 'Ratio', value: `${(results.duplicate_ratio * 100).toFixed(1)}%`, color: 'text-purple-400' }
    ] : [];

    return (
        <div className="space-y-8">
            <header>
                <h1>Semantic Image Deduplicator</h1>
                <p className="text-slate-400">Clean your gallery using advanced AI semantic hashing</p>
            </header>

            <main className="glass-card space-y-6">
                {/* Upload Area */}
                <div
                    className={`drop-zone ${isDragActive ? 'active' : ''}`}
                    onDragOver={(e) => { e.preventDefault(); setIsDragActive(true); }}
                    onDragLeave={() => setIsDragActive(false)}
                    onDrop={onDrop}
                    onClick={() => document.getElementById('fileInput').click()}
                >
                    <input
                        id="fileInput"
                        type="file"
                        multiple
                        onChange={onFileChange}
                        className="hidden"
                        accept="image/*"
                    />
                    <div className="flex flex-col items-center space-y-2 text-slate-300">
                        <Upload size={48} className="text-blue-500 mb-2" />
                        <p className="text-lg font-medium">
                            {files.length > 0 ? `${files.length} images ready` : "Drag & drop a folder or click to select"}
                        </p>
                        <p className="text-sm opacity-60">Supports PNG, JPG, WEBP, HEIC</p>
                    </div>
                </div>

                {/* Controls */}
                <div className="flex flex-wrap justify-center items-center gap-8 py-4">
                    <div className="flex items-center space-x-4">
                        <Sliders size={20} className="text-purple-400" />
                        <div className="text-left">
                            <label className="block text-xs text-slate-400 uppercase tracking-wider font-bold">Threshold</label>
                            <div className="flex items-center space-x-3">
                                <input
                                    type="range"
                                    min="0.5"
                                    max="1.0"
                                    step="0.01"
                                    value={threshold}
                                    onChange={(e) => setThreshold(parseFloat(e.target.value))}
                                />
                                <span className="font-mono text-blue-400">{threshold.toFixed(2)}</span>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center space-x-4">
                        <ImageIcon size={20} className="text-emerald-400" />
                        <div className="text-left">
                            <label className="block text-xs text-slate-400 uppercase tracking-wider font-bold">Best Examples</label>
                            <div className="flex items-center space-x-3">
                                <input
                                    type="number"
                                    min="1"
                                    max="20"
                                    value={representativeSize}
                                    onChange={(e) => setRepresentativeSize(parseInt(e.target.value))}
                                    className="w-16 bg-slate-800 border border-slate-700 rounded px-2 py-1 text-emerald-400 font-mono"
                                />
                                <span className="text-xs text-slate-500 italic">(Default: 3)</span>
                            </div>
                        </div>
                    </div>

                    <button
                        className="btn btn-primary h-12 px-8 flex items-center space-x-2"
                        disabled={files.length === 0 || loading}
                        onClick={handleDeduplicate}
                    >
                        {loading ? <Loader2 className="animate-spin" /> : <ImageIcon size={20} />}
                        <span>{loading ? "Processing..." : "Deduplicate Images"}</span>
                    </button>
                </div>

                {/* Stats */}
                {results && (
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-slate-800/50 rounded-xl">
                        {stats.map(s => (
                            <div key={s.label}>
                                <p className="text-xs text-slate-500 uppercase font-bold">{s.label}</p>
                                <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
                            </div>
                        ))}
                    </div>
                )}
            </main>

            {/* Results View */}
            {results && (
                <section className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500">

                    {results.representatives.length > 0 && (
                        <div className="space-y-4">
                            <h3 className="text-left text-xl font-bold flex items-center space-x-2">
                                <div className="w-2 h-6 bg-emerald-500 rounded-full" />
                                <span>Representative Images</span>
                            </h3>
                            <div className="image-grid">
                                {results.representatives.map((img, idx) => (
                                    <ImageCard key={`rep-${idx}`} image={img} type="representative" />
                                ))}
                            </div>
                        </div>
                    )}

                    <div className="space-y-4">
                        <h3 className="text-left text-xl font-bold flex items-center space-x-2">
                            <div className="w-2 h-6 bg-blue-500 rounded-full" />
                            <span>Unique Gallery</span>
                        </h3>
                        <div className="image-grid">
                            {results.deduplicated.map((img, idx) => (
                                <ImageCard key={`dedup-${idx}`} image={img} type="unique" />
                            ))}
                        </div>
                    </div>

                    {results.duplicates.length > 0 && (
                        <div className="space-y-4">
                            <h3 className="text-left text-xl font-bold flex items-center space-x-2">
                                <div className="w-2 h-6 bg-rose-500 rounded-full" />
                                <span>Identified Duplicates</span>
                            </h3>
                            <div className="image-grid">
                                {results.duplicates.map((img, idx) => (
                                    <ImageCard
                                        key={`dup-${idx}`}
                                        image={img}
                                        type="duplicate"
                                        onDelete={handleDelete}
                                    />
                                ))}
                            </div>
                        </div>
                    )}
                </section>
            )}
        </div>
    );
};

export default App;
