'use client';

import React, { useRef, useState } from 'react';
import { Upload, FileText, Image as ImageIcon, X } from 'lucide-react';

export interface ResumeFileValue {
  name: string;
  size: number;
  type: string;
  dataUrl?: string;
}

interface ResumeDropzoneProps {
  value: ResumeFileValue | null;
  onChange: (file: ResumeFileValue | null) => void;
  label?: string;
}

export default function ResumeDropzone({
  value,
  onChange,
  label = 'Upload Resume (PDF or Image)',
}: ResumeDropzoneProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSelectedFile = (file: File | undefined) => {
    if (!file) return;
    const isPdf =
      file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    const isImage = file.type.startsWith('image/');

    if (!isPdf && !isImage) {
      setError('Please upload a PDF document or an image file (PNG, JPG, WEBP).');
      return;
    }

    setError(null);

    if (file.size <= 2 * 1024 * 1024) {
      const reader = new FileReader();
      reader.onload = () => {
        onChange({
          name: file.name,
          size: file.size,
          type: file.type || (isPdf ? 'application/pdf' : 'image/*'),
          dataUrl: typeof reader.result === 'string' ? reader.result : undefined,
        });
      };
      reader.readAsDataURL(file);
    } else {
      onChange({
        name: file.name,
        size: file.size,
        type: file.type || (isPdf ? 'application/pdf' : 'image/*'),
      });
    }
  };

  const formatBytes = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  return (
    <div>
      <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1.5">
        {label}
      </label>

      <input
        ref={inputRef}
        type="file"
        accept=".pdf,image/*"
        className="hidden"
        onChange={(e) => {
          handleSelectedFile(e.target.files?.[0]);
          e.target.value = '';
        }}
      />

      {value ? (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-blue-200 bg-blue-50/60 px-4 py-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-white border border-blue-100 flex items-center justify-center text-[#0062c5] flex-shrink-0">
              {value.type.startsWith('image/') ? (
                <ImageIcon className="w-4 h-4" />
              ) : (
                <FileText className="w-4 h-4" />
              )}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-gray-900 truncate">
                {value.name}
              </p>
              <p className="text-xs text-gray-500">{formatBytes(value.size)}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onChange(null)}
            aria-label="Remove resume file"
            className="p-1.5 rounded-lg text-gray-500 hover:text-red-600 hover:bg-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <div
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            handleSelectedFile(e.dataTransfer.files?.[0]);
          }}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              inputRef.current?.click();
            }
          }}
          className={`rounded-xl border-2 border-dashed px-4 py-5 text-center transition-all cursor-pointer ${
            isDragging
              ? 'border-[#0062c5] bg-blue-50/70'
              : 'border-gray-300 bg-gray-50 hover:border-[#0062c5] hover:bg-blue-50/30'
          }`}
        >
          <div className="flex flex-col items-center gap-1.5">
            <div className="w-9 h-9 rounded-full bg-white border border-gray-200 flex items-center justify-center text-[#0062c5]">
              <Upload className="w-4 h-4" />
            </div>
            <p className="text-xs sm:text-sm font-medium text-gray-800">
              Drag &amp; drop your resume here, or{' '}
              <span className="text-[#0062c5] font-semibold underline">
                upload from folder
              </span>
            </p>
            <p className="text-[11px] text-gray-500">
              Supports PDF or Image files (PNG, JPG, WEBP)
            </p>
          </div>
        </div>
      )}

      {error && <p className="mt-1.5 text-xs text-red-600 font-medium">{error}</p>}
    </div>
  );
}
