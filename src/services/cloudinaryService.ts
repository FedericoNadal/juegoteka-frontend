import {
    API_URL,
    getHeaders
} from "./http";

type TipoImagen = "perfil" | "juego";

interface FirmaCloudinary {
    signature: string;
    timestamp: number;
    cloudName: string;
    apiKey: string;
    folder: string;
}

interface RespuestaCloudinary {
    secure_url: string;
    public_id: string;
    error?: {
        message: string;
    };
}

/**
 * Sube una imagen directamente a Cloudinary.
 *
 * Primero solicita una firma temporal al backend.
 * Después utiliza esa firma para autorizar la subida
 * sin exponer las credenciales privadas.
 */
export async function subirImagen(
    archivo: File,
    tipo: TipoImagen,
    token: string
): Promise<{ secure_url: string; public_id: string }> {

    // 1. Solicitar autorización al backend.
    const respuestaFirma = await fetch(
        `${API_URL}/cloudinary/signature`,
        {
            method: "POST",
            headers: getHeaders(token),
            body: JSON.stringify({ tipo })
        }
    );

  const datosFirma = await respuestaFirma.json();

if (!respuestaFirma.ok) {
    throw new Error(
        datosFirma.message ||
        "No se pudo obtener la firma de Cloudinary"
    );
}

    const firma = datosFirma as FirmaCloudinary;

    // 2. Preparar los datos para subir el archivo.
    const formulario = new FormData();

    formulario.append("file", archivo);
    formulario.append("api_key", firma.apiKey);
    formulario.append("timestamp", firma.timestamp.toString());
    formulario.append("folder", firma.folder);
    formulario.append("signature", firma.signature);

    // 3. Subir directamente a Cloudinary.
    const respuestaSubida = await fetch(
        `https://api.cloudinary.com/v1_1/${firma.cloudName}/image/upload`,
        {
            method: "POST",
            body: formulario
        }
    );

    const datosSubida: RespuestaCloudinary =
        await respuestaSubida.json();

    if (!respuestaSubida.ok) {
        throw new Error(
            datosSubida.error?.message ||
            "No se pudo subir la imagen a Cloudinary"
        );
    }

    // 4. Devolver los datos necesarios para persistir la imagen.
    return {
        secure_url: datosSubida.secure_url,
        public_id: datosSubida.public_id
    };
}