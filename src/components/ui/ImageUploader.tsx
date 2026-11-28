import { useEffect, useId, useState } from "react";

interface ImageUploaderProps {
    imagenActual?: string;
    onChange: (archivo: File | null) => void;
    disabled?: boolean;
}

const MAX_SIZE = 2 * 1024 * 1024;

const FORMATOS_PERMITIDOS = [
    "image/jpeg",
    "image/png",
    "image/webp"
];

function ImageUploader({
    imagenActual,
    onChange,
    disabled = false
}: ImageUploaderProps) {

    const inputId = useId();

    const [archivo, setArchivo] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    // Genera una URL temporal para mostrar la imagen seleccionada.
    useEffect(() => {

        if (!archivo) {
            setPreviewUrl(null);
            return;
        }

        const url = URL.createObjectURL(archivo);

        setPreviewUrl(url);

        return () => {
            URL.revokeObjectURL(url);
        };

    }, [archivo]);

    function handleChange(event: React.ChangeEvent<HTMLInputElement>) {

        const archivoSeleccionado = event.target.files?.[0];

        if (!archivoSeleccionado) {
            return;
        }

        if (!FORMATOS_PERMITIDOS.includes(archivoSeleccionado.type)) {
            setError("El formato debe ser JPG, PNG o WebP.");
            event.target.value = "";
            return;
        }

        if (archivoSeleccionado.size > MAX_SIZE) {
            setError("La imagen no puede superar los 2 MB.");
            event.target.value = "";
            return;
        }

        setArchivo(archivoSeleccionado);
        setError(null);

        onChange(archivoSeleccionado);
    }

    function handleRemove() {

        setArchivo(null);
        setError(null);

        onChange(null);
    }

    const imagenPreview = previewUrl || imagenActual;

    return (
        <div className="flex flex-col gap-3">

            <label
                htmlFor={inputId}
                className="font-medium text-amber-900"
            >
                Imagen
            </label>

            {imagenPreview && (
                <div className="flex justify-center">
                    <img
                        src={imagenPreview}
                        alt="Vista previa de la imagen"
                        className="
                            w-40
                            h-40
                            object-cover
                            rounded-lg
                            border
                            border-amber-900/30
                        "
                    />
                </div>
            )}

            <input
                id={inputId}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleChange}
                disabled={disabled}
                className="
                    w-full
                    text-sm
                    text-stone-700
                    file:mr-3
                    file:rounded-md
                    file:border-0
                    file:bg-amber-800
                    file:px-4
                    file:py-2
                    file:text-white
                    hover:file:bg-amber-900
                    disabled:opacity-50
                "
            />

            {archivo && (
                <button
                    type="button"
                    onClick={handleRemove}
                    disabled={disabled}
                    className="
                        self-start
                        text-sm
                        text-red-700
                        underline
                        hover:text-red-900
                        disabled:opacity-50
                    "
                >
                    Cancelar cambio de imagen
                </button>
            )}

            <p className="text-xs text-stone-500">
                Formatos permitidos: JPG, PNG y WebP. Tamaño máximo: 2 MB.
            </p>

            {error && (
                <p className="text-sm text-red-700">
                    {error}
                </p>
            )}

        </div>
    );
}

export default ImageUploader;