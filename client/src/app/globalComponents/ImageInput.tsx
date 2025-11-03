"use client";

import { Badge } from "@/components/ui/badge";
import { Image as ImageIcon, Sparkles, Upload } from "lucide-react";
import { ChangeEvent, DragEvent, forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";

// 타입 정의
export interface ImagePreview {
  id: number;
  file: File;
  preview: string;
  name: string;
  size: number;
}

export interface ImageInputRef {
  clear: () => void;
  getFile: () => File | null;
}

export interface ImageInputProps {
  value?: File | null;
  onChange: (file: File | null) => void;
  onError?: (error: string) => void;
  maxFileSize?: number;
  acceptedTypes?: string[];
  className?: string;
  disabled?: boolean;
  placeholder?: string;
  variant?: "default" | "glassmorphism" | "neumorphism" | "gradient";
}

// 상수
export const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
export const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"] as const;

type AcceptedImageType = (typeof ACCEPTED_IMAGE_TYPES)[number];

// 타입 가드 함수
const isAcceptedImageType = (type: string): type is AcceptedImageType => {
  return (ACCEPTED_IMAGE_TYPES as readonly string[]).includes(type);
};

const ImageInput = forwardRef<ImageInputRef, ImageInputProps>(
  (
    {
      value = null,
      onChange,
      onError,
      maxFileSize = MAX_FILE_SIZE,
      acceptedTypes = ACCEPTED_IMAGE_TYPES,
      className = "",
      disabled = false,
      placeholder = "Drop your image here or click to browse",
      variant = "glassmorphism",
      ...props
    },
    ref,
  ) => {
    const [imagePreview, setImagePreview] = useState<ImagePreview | null>(null);
    const [dragActive, setDragActive] = useState<boolean>(false);
    const [isHovered, setIsHovered] = useState<boolean>(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // 부모 컴포넌트에서 접근할 수 있는 메서드들
    useImperativeHandle(ref, () => ({
      clear: () => {
        setImagePreview(null);
        onChange(null);
      },
      getFile: () => value,
    }));

    const validateFile = (file: File): string | null => {
      if (!isAcceptedImageType(file.type)) {
        const supportedFormats = acceptedTypes.map((type) => type.split("/")[1].toUpperCase()).join(", ");
        return `Unsupported format. Supported: ${supportedFormats}`;
      }
      if (file.size > maxFileSize) {
        return `File too large. Max size: ${formatFileSize(maxFileSize)}`;
      }
      return null;
    };

    const handleFiles = (files: FileList): void => {
      if (disabled) return;

      const file = files[0];
      if (!file) return;

      const error = validateFile(file);
      if (error) {
        onError?.(error);
        return;
      }

      // 미리보기 생성
      const reader = new FileReader();
      reader.onload = (e: ProgressEvent<FileReader>) => {
        if (e.target?.result) {
          const preview: ImagePreview = {
            id: Date.now(),
            file: file,
            preview: e.target.result as string,
            name: file.name,
            size: file.size,
          };
          setImagePreview(preview);
          onChange(file);
        }
      };
      reader.readAsDataURL(file);
    };

    const handleFileInput = (e: ChangeEvent<HTMLInputElement>): void => {
      const files = e.target.files;
      if (files && files.length > 0) {
        handleFiles(files);
      }
      e.target.value = "";
    };

    const handleDrop = (e: DragEvent<HTMLDivElement>): void => {
      e.preventDefault();
      e.stopPropagation();
      setDragActive(false);

      if (disabled) return;

      const files = e.dataTransfer.files;
      if (files && files.length > 0) {
        handleFiles(files);
      }
    };

    const handleDrag = (e: DragEvent<HTMLDivElement>): void => {
      e.preventDefault();
      e.stopPropagation();

      if (disabled) return;

      if (e.type === "dragenter" || e.type === "dragover") {
        setDragActive(true);
      } else if (e.type === "dragleave") {
        setDragActive(false);
      }
    };

    const removeImage = (): void => {
      if (disabled) return;
      setImagePreview(null);
      onChange(null);
    };

    const openFileDialog = (): void => {
      if (disabled) return;
      fileInputRef.current?.click();
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>): void => {
      if (disabled) return;
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openFileDialog();
      }
    };

    const formatFileSize = (bytes: number): string => {
      if (bytes === 0) return "0 Bytes";
      const k = 1024;
      const sizes = ["Bytes", "KB", "MB", "GB"] as const;
      const i = Math.floor(Math.log(bytes) / Math.log(k));
      return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
    };

    const getSupportedFormatsText = (): string => {
      return acceptedTypes.map((type) => type.split("/")[1].toUpperCase()).join(", ");
    };

    // 2025 스타일 variants
    const getVariantClasses = () => {
      const baseClasses = "relative transition-all duration-500 ease-out";

      switch (variant) {
        case "glassmorphism":
          return `${baseClasses} backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl ${dragActive ? "bg-white/20 scale-[1.02]" : ""} ${isHovered ? "bg-white/15" : ""}`;

        case "neumorphism":
          return `${baseClasses} bg-gray-50 rounded-3xl`;

        case "gradient":
          return `${baseClasses} bg-gradient-to-br from-cyan-500/10 via-pink-500/10 to-orange-500/10 border-2 border-transparent bg-clip-padding rounded-2xl ${
            dragActive ? "from-cyan-500/20 via-pink-500/20 to-orange-500/20 scale-[1.01]" : ""
          }`;

        default:
          return `${baseClasses} border-2 border-dashed border-gray-200 rounded-xl ${
            dragActive ? "border-green-400 bg-green-50/50 scale-[1.01]" : ""
          } ${isHovered ? "border-gray-300 bg-gray-50/30" : ""}`;
      }
    };

    useEffect(() => {
      if (value) {
        const reader = new FileReader();
        reader.onload = (e: ProgressEvent<FileReader>) => {
          if (e.target?.result) {
            const preview: ImagePreview = {
              id: Date.now(),
              file: value,
              preview: e.target.result as string,
              name: value.name,
              size: value.size,
            };
            setImagePreview(preview);
          }
        };
        reader.readAsDataURL(value);
      } else {
        setImagePreview(null);
      }
    }, [value]);

    return (
      <div className={`space-y-6 ${className}`} {...props}>
        <div
          className={`${getVariantClasses()} cursor-pointer h-72 group`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          onClick={openFileDialog}
          onKeyDown={handleKeyDown}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          role="button"
          tabIndex={disabled ? -1 : 0}
          aria-label="Upload image file"
        >
          <input ref={fileInputRef} type="file" accept={acceptedTypes.join(",")} onChange={handleFileInput} disabled={disabled} className="hidden" aria-hidden="true" />

          {imagePreview ? (
            // 이미지 미리보기 with 2025 trends
            <div className="relative h-full">
              <img src={imagePreview.preview} alt={`Preview: ${imagePreview.name}`} className="w-full h-full object-cover rounded-xl border-3 border-dashed" loading="lazy" />
              {/* Modern overlay with glassmorphism */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-all duration-300" />
              {/* Modern file info overlay */}``
              <div className="absolute bottom-0 left-0 right-0 p-6">
                <div className="backdrop-blur-xl bg-white/10 rounded-xl p-4 border border-white/20">
                  <div className="flex items-center justify-between">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-white truncate" title={imagePreview.name}>
                        {imagePreview.name}
                      </p>
                      <p className="text-xs text-white/80">{formatFileSize(imagePreview.size)}</p>
                    </div>
                    <Badge variant="secondary" className="ml-3 bg-white/20 text-white border-white/20">
                      Ready
                    </Badge>
                  </div>
                </div>
              </div>
              {/* Change prompt */}
              <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300">
                <div className="backdrop-blur-xl bg-white/20 px-6 py-3 rounded-2xl border border-white/30 transform translate-y-4 group-hover:translate-y-0 transition-all duration-300">
                  <div className="flex items-center gap-2 text-white">
                    <Sparkles className="h-4 w-4" />
                    <span className="text-sm font-medium">이미지 변경</span>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            // Empty state with modern design
            <div className="h-full flex flex-col items-center justify-center p-8 text-center rounded-xl border-3 border-dashed">
              <div className="relative">
                {/* Animated background circle */}
                <div className="absolute inset-0 rounded-full bg-gradient-to-br from-green-400/20 to-cyan-600/20 animate-pulse" />

                {/* Icon with modern styling */}
                <div className="relative w-20 h-20 rounded-full bg-gradient-to-br from-green-500/10 to-cyan-600/10 flex items-center justify-center border border-green-200/50 backdrop-blur-sm">
                  {dragActive ? (
                    <div className="animate-bounce">
                      <Sparkles className="h-8 w-8 text-green-500" />
                    </div>
                  ) : (
                    <div className={`transition-all duration-300 ${isHovered ? "scale-110" : ""}`}>
                      <Upload className="h-8 w-8 text-gray-600" />
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-8 space-y-3">
                <h3 className="text-lg font-semibold text-gray-900">{dragActive ? "Drop it here!" : "Upload your image"}</h3>
                <p className="text-sm text-gray-600 max-w-xs">{placeholder}</p>

                {/* Modern tech specs display */}
                <div className="flex items-center justify-center gap-4 pt-4">
                  <div className="flex items-center gap-1 text-xs text-gray-500">
                    <ImageIcon className="h-3 w-3" />
                    <span>{getSupportedFormatsText()}</span>
                  </div>
                  <div className="w-1 h-1 rounded-full bg-gray-300" />
                  <div className="text-xs text-gray-500">Max {formatFileSize(maxFileSize)}</div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  },
);

ImageInput.displayName = "ImageInput";

export default ImageInput;
