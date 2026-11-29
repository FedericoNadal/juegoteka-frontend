import type { Juego } from "../types/juego";

import {
    API_URL,
    getHeaders
} from "./http";

/**
 * Obtiene todos los juegos disponibles
 * en el catálogo.
 *
 * El endpoint actualmente es público,
 * por lo que no necesitamos enviar JWT.
 */
export async function obtenerJuegos(): Promise<Juego[]> {

    const response = await fetch(
        `${API_URL}/juegos`,
        {
            method: "GET",
            headers: getHeaders()
        }
    );

    if (!response.ok) {
        throw new Error(
            "No se pudo obtener el catálogo de juegos"
        );
    }

    return response.json();
}

/**
 * Agrega un juego a la colección
 * del usuario actualmente autenticado.
 *
 * El backend obtiene el usuario
 * desde el JWT.
 */
export async function agregarAMisJuegos(
    token: string,
    idJuego: string
) {

    const response = await fetch(
        `${API_URL}/usuarios/misJuegos/${idJuego}`,
        {
            method: "PUT",
            headers: getHeaders(token)
        }
    );

    console.log("Agregar juego - Status:", response.status);
    console.log("Agregar juego - OK:", response.ok);

    const data = await response.json();

    console.log("Agregar juego - Respuesta:", data);

    if (!response.ok) {
        throw new Error(
            data.message || "No se pudo agregar el juego"
        );
    }

    return data;
}
export async function eliminarDeMisJuegos(
    token: string,
    idJuego: string
) {

    const response = await fetch(
        `${API_URL}/usuarios/misJuegos/${idJuego}`,
        {
            method: "DELETE",
            headers: getHeaders(token)
        }
    );

    console.log(
        "Eliminar juego - Status:",
        response.status
    );

    const data = await response.json();

    console.log(
        "Eliminar juego - Respuesta:",
        data
    );

    if (!response.ok) {
        throw new Error(
            data.message || "No se pudo eliminar el juego"
        );
    }

    return data;
}

/**
 * Obtiene los datos completos de un juego.
 *
 * El endpoint es público y permite consultar
 * el reglamento y demás información por ID.
 */
export async function obtenerJuegoPorId(
    id: string
): Promise<Juego> {

    const response = await fetch(
        `${API_URL}/juegos/${id}`,
        {
            method: "GET",
            headers: getHeaders()
        }
    );

    if (!response.ok) {
        throw new Error(
            "No se pudo obtener la información del juego"
        );
    }

    return response.json();
}
/**
 * Da de baja un juego del catálogo.
 *
 * La baja es lógica: el juego permanece
 * en la base de datos con estado "eliminado".
 * Solo los administradores pueden realizarla.
 */
export async function eliminarJuego(
    idJuego: string,
    token: string
): Promise<Juego> {

    const response = await fetch(
        `${API_URL}/juegos/delete/${idJuego}`,
        {
            method: "DELETE",
            headers: getHeaders(token)
        }
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            data.message || "No se pudo eliminar el juego"
        );
    }

    return data;
}
/**
 * Crea un nuevo juego en el catálogo compartido.
 *
 * La imagen debe estar previamente subida a Cloudinary.
 * El backend determina el estado inicial del juego.
 * Solo juegotekas y administradores pueden realizar esta operación.
 */
export async function crearJuego(
    datos: Omit<Juego, "_id" | "estado">,
    token: string
): Promise<Juego> {

    const response = await fetch(
        `${API_URL}/juegos/create`,
        {
            method: "POST",
            headers: getHeaders(token),
            body: JSON.stringify(datos)
        }
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            data.message || "No se pudo crear el juego"
        );
    }

    return data;
}

/**
 * Actualiza los datos de un juego existente.
 *
 * La imagen debe ser la URL actual o una nueva URL de Cloudinary.
 * El backend controla que el juego exista, esté activo
 * y que el usuario tenga permisos de administrador.
 */
export async function actualizarJuego(
    idJuego: string,
    datos: Omit<Juego, "_id" | "estado">,
    token: string
): Promise<Juego> {

    const response = await fetch(
        `${API_URL}/juegos/update/${idJuego}`,
        {
            method: "PUT",
            headers: getHeaders(token),
            body: JSON.stringify(datos)
        }
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            data.message || "No se pudo actualizar el juego"
        );
    }

    return data;
}