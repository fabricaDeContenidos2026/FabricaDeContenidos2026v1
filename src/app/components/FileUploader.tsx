import { useState, useCallback } from "react";
import { Upload, File, CheckCircle, XCircle, Loader2 } from "lucide-react";

interface FileUploaderProps {
  acceptedFormats: string[];
  onUpload: (files: File[]) => Promise<void>;
  multiple?: boolean;
  title?: string;
}

type UploadStatus = "idle" | "uploading" | "processing" | "success" | "error";

export function FileUploader({
  acceptedFormats,
  onUpload,
  multiple = false,
  title = "Subir archivos",
}: FileUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [status, setStatus] = useState<UploadStatus>("idle");
  const [uploadedFiles, setUploadedFiles] = useState<string[]>([]);
  const inputId = `file-upload-${Math.random().toString(36).slice(2, 8)}`;

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const processFiles = async (files: File[]) => {
    setStatus("uploading");
    setUploadedFiles(files.map((f) => f.name));
    await new Promise((r) => setTimeout(r, 800));
    setStatus("processing");
    try {
      await onUpload(files);
      setStatus("success");
      setTimeout(() => { setStatus("idle"); setUploadedFiles([]); }, 1500);
    } catch {
      setStatus("error");
      setTimeout(() => { setStatus("idle"); setUploadedFiles([]); }, 2500);
    }
  };

  const handleDrop = useCallback(async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    await processFiles(Array.from(e.dataTransfer.files));
  }, [onUpload]);

  const handleFileSelect = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    await processFiles(Array.from(e.target.files));
  }, [onUpload]);

  const borderColor =
    status === "success"
      ? "border-[#7eba00]/50 bg-[#7eba00]/10"
      : status === "error"
      ? "border-red-400/40 bg-red-500/10"
      : status === "uploading" || status === "processing"
      ? "border-[#18345c]/50 bg-[#18345c]/10"
      : isDragging
      ? "border-[#7eba00]/60 bg-[#7eba00]/10"
      : "border-white/[0.12] bg-white/[0.04] hover:bg-white/[0.07]";

  const icon =
    status === "uploading" || status === "processing"
      ? <Loader2 className="w-10 h-10 text-[#18345c] animate-spin" />
      : status === "success"
      ? <CheckCircle className="w-10 h-10 text-[#7eba00]" />
      : status === "error"
      ? <XCircle className="w-10 h-10 text-red-400" />
      : <Upload className={`w-10 h-10 ${isDragging ? "text-[#7eba00]" : "text-white/30"}`} />;

  const label =
    status === "uploading"
      ? "Cargando archivos..."
      : status === "processing"
      ? "Procesando contenido..."
      : status === "success"
      ? "¡Cargado exitosamente!"
      : status === "error"
      ? "Error al cargar"
      : isDragging
      ? "Suelta aquí"
      : title;

  return (
    <div
      className={`relative border-2 border-dashed rounded-2xl p-10 backdrop-blur-xl transition-all duration-300 ${borderColor}`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <input
        type="file"
        id={inputId}
        className="hidden"
        accept={acceptedFormats.join(",")}
        multiple={multiple}
        onChange={handleFileSelect}
        disabled={status !== "idle"}
      />
      <label htmlFor={inputId} className="flex flex-col items-center cursor-pointer">
        {icon}
        <h3 className="mt-3 text-lg text-white/80" style={{ fontFamily: "var(--font-montserrat)" }}>
          {label}
        </h3>
        {status === "idle" && (
          <>
            <p className="mt-1 text-sm text-white/40">Arrastra y suelta o haz clic para seleccionar</p>
            <p className="mt-1 text-xs text-white/25">Formatos: {acceptedFormats.join(", ")}</p>
          </>
        )}
        {(status === "uploading" || status === "processing") && uploadedFiles.length > 0 && (
          <div className="mt-4 w-full max-w-md space-y-2">
            {uploadedFiles.map((name, i) => (
              <div key={i} className="flex items-center gap-2 text-sm text-white/60 bg-white/[0.06] px-4 py-2 rounded-lg">
                <File className="w-4 h-4" />
                <span className="truncate">{name}</span>
              </div>
            ))}
          </div>
        )}
      </label>
    </div>
  );
}