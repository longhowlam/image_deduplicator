import React from 'react';
import { Trash2, Check, Copy, Ghost } from 'lucide-react';

const ImageCard = ({ image, type, onDelete }) => {
    const getBadge = () => {
        switch (type) {
            case 'representative':
                return <span className="badge badge-rep"><Check size={12} className="inline mr-1" /> Representative</span>;
            case 'duplicate':
                return <span className="badge badge-dup"><Copy size={12} className="inline mr-1" /> Duplicate</span>;
            default:
                return <span className="badge badge-unique"><Ghost size={12} className="inline mr-1" /> Unique</span>;
        }
    };

    return (
        <div className="image-card">
            {getBadge()}
            <img src={image.url} alt={image.filename} loading="lazy" />
            <div className="p-3 flex justify-between items-center text-left">
                <div className="truncate text-xs text-slate-400 max-w-[120px]">
                    {image.filename}
                </div>
                {type === 'duplicate' && (
                    <button
                        onClick={() => onDelete(image.filename)}
                        className="text-red-500 hover:text-red-400 p-1"
                        title="Delete duplicate"
                    >
                        <Trash2 size={16} />
                    </button>
                )}
            </div>
        </div>
    );
};

export default ImageCard;
