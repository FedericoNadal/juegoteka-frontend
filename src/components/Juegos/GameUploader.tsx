
import { useState } from "react";

import { useAuth } from "../../hooks/useAuth";

import { crearJuego } from "../../services/juegoService";
import { subirImagen } from "../../services/cloudinaryService";

import type { Juego } from "../../types/juego";

import ImageUploader from "../ui/ImageUploader";
import Button from "../ui/Button";

/**
 * Propiedades que recibe el componente.
 *
 * onCreated permite comunicar al componente padre que el juego
 * se creó correctamente, entregándole el objeto devuelto por el backend.
 *
 * onCancel es opcional porque el formulario puede utilizarse
 * en distintos contextos de la aplicación.
 */
interface GameUploaderProps {
    onCreated: (juego: Juego) => void;
    onCancel?: () => void;
}

/**
 * Formulario para incorporar juegos al catálogo compartido de Juegoteka.
 *
 * Se reutiliza desde distintas secciones de la aplicación,
 * como Administración y Estudio.
 *
 * El componente se ocupa de recopilar y validar los datos,
 * subir la imagen a Cloudinary y solicitar al backend la creación del juego.
 */
function GameUploader({
    onCreated,
    onCancel
}: GameUploaderProps) {

    // Recuperamos el token de autenticación del contexto global.
    // El backend lo utiliza para identificar al usuario y verificar sus permisos.
    const { token } = useAuth();

    // Estados correspondientes a los campos descriptivos del juego.
    const [titulo, setTitulo] = useState("");
    const [descripcion, setDescripcion] = useState("");
    const [reglamento, setReglamento] = useState("");

    // Los campos numéricos se mantienen como strings porque los inputs
    // HTML entregan sus valores como texto. Se convierten a Number al guardar.
    const [cantJugadoresMin, setCantJugadoresMin] = useState("1");
    const [cantJugadoresMax, setCantJugadoresMax] = useState("4");
    const [tiempoEstimado, setTiempoEstimado] = useState("30");

    // Conservamos el archivo seleccionado, no su URL.
    // La subida a Cloudinary se realiza recién al confirmar el formulario.
    const [archivo, setArchivo] = useState<File | null>(null);

    // Estados utilizados para controlar el envío y comunicar errores al usuario.
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    /**
     * Procesa el envío del formulario.
     *
     * El flujo tiene dos operaciones consecutivas:
     * 1. Subir la imagen a Cloudinary.
     * 2. Crear el juego en nuestra API utilizando la URL obtenida.
     *
     * Si alguna operación falla, se informa el error y se detiene el proceso.
     */
    async function handleSubmit(
        event: React.FormEvent<HTMLFormElement>
    ) {

        // Evitamos que el navegador recargue la página al enviar el formulario.
        event.preventDefault();

        // Sin token no podemos realizar operaciones que requieren autenticación.
        if (!token) {
            setError("Necesitás iniciar sesión para crear un juego.");
            return;
        }

        // El modelo del backend exige que todos los juegos tengan una imagen.
        if (!archivo) {
            setError("Tenés que seleccionar una imagen para el juego.");
            return;
        }

        // Convertimos los valores de los inputs numéricos a números
        // para poder validarlos y enviarlos con el tipo correcto.
        const minimo = Number(cantJugadoresMin);
        const maximo = Number(cantJugadoresMax);
        const tiempo = Number(tiempoEstimado);

        // Validaciones básicas de consistencia de los datos.
        if (minimo < 1 || maximo < minimo || tiempo < 1) {
            setError("Revisá las cantidades de jugadores y el tiempo estimado.");
            return;
        }

        // Bloqueamos el formulario durante la operación para evitar
        // envíos duplicados y limpiamos errores anteriores.
        setLoading(true);
        setError(null);

        try {

            // PRIMER PASO: subir la imagen.
            //
            // El frontend solicita una firma al backend y luego envía
            // el archivo directamente a Cloudinary.
            // La respuesta incluye secure_url, que utilizaremos al crear el juego.
            const imagen = await subirImagen(
                archivo,
                "juego",
                token
            );

            // SEGUNDO PASO: crear el juego en nuestra API.
            //
            // Enviamos los datos del formulario y la URL pública de Cloudinary.
            // El backend se ocupa de guardar el juego en MongoDB y asignarle
            // su estado inicial.
            const nuevoJuego = await crearJuego(
                {
                    titulo: titulo.trim(),
                    imagen: imagen.secure_url,
                    descripcion: descripcion.trim(),
                    reglamento: reglamento.trim(),
                    cantJugadoresMin: minimo,
                    cantJugadoresMax: maximo,
                    tiempoEstimado: tiempo
                },
                token
            );

            // Comunicamos el resultado al componente padre.
            // Este decidirá cómo actualizar la interfaz después de la creación.
            onCreated(nuevoJuego);

        } catch (error) {

            // Registramos el error en consola para facilitar la depuración.
            console.error("Error al crear juego:", error);

            // Mostramos un mensaje comprensible en la interfaz.
            setError(
                error instanceof Error
                    ? error.message
                    : "No se pudo crear el juego."
            );

        } finally {

            // Independientemente del resultado, habilitamos nuevamente
            // el formulario al finalizar el proceso.
            setLoading(false);

        }
    }

    return (
        <form
            onSubmit={handleSubmit}
            className="flex flex-col bg-amber-50/50 gap-4 p-2"
        >

            {/* Nombre identificatorio del juego. */}
            <div>
                <label
                    htmlFor="titulo"
                    className="mb-1 block font-medium text-amber-900"
                >
                    Nombre del juego
                </label>

                <input
                    id="titulo"
                    type="text"
                    value={titulo}
                    onChange={event => setTitulo(event.target.value)}
                    required
                    disabled={loading}
                    className="w-full rounded-lg border border-amber-900/30 p-2"
                />
            </div>

            {/* Descripción breve para que los usuarios conozcan el juego. */}
            <div>
                <label
                    htmlFor="descripcion"
                    className="mb-1 block font-medium text-amber-900"
                >
                    Descripción
                </label>

                <textarea
                    id="descripcion"
                    value={descripcion}
                    onChange={event => setDescripcion(event.target.value)}
                    required
                    disabled={loading}
                    rows={3}
                    className="w-full rounded-lg border border-amber-900/30 p-2"
                />
            </div>

            {/* Reglamento completo que luego podrán consultar los jugadores. */}
            <div>
                <label
                    htmlFor="reglamento"
                    className="mb-1 block font-medium text-amber-900"
                >
                    Reglamento
                </label>

                <textarea
                    id="reglamento"
                    value={reglamento}
                    onChange={event => setReglamento(event.target.value)}
                    required
                    disabled={loading}
                    rows={6}
                    className="w-full rounded-lg border border-amber-900/30 p-2"
                />
            </div>

            {/* Agrupamos los datos numéricos en una grilla.
                En pantallas pequeñas se muestran uno debajo del otro. */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

                <div>
                    <label
                        htmlFor="cantJugadoresMin"
                        className="mb-1 block text-sm font-medium text-amber-900"
                    >
                        Mínimo de jugadores
                    </label>

                    <input
                        id="cantJugadoresMin"
                        type="number"
                        min="1"
                        value={cantJugadoresMin}
                        onChange={event => setCantJugadoresMin(event.target.value)}
                        required
                        disabled={loading}
                        className="w-full rounded-lg border border-amber-900/30 p-2"
                    />
                </div>

                <div>
                    <label
                        htmlFor="cantJugadoresMax"
                        className="mb-1 block text-sm font-medium text-amber-900"
                    >
                        Máximo de jugadores
                    </label>

                    <input
                        id="cantJugadoresMax"
                        type="number"
                        min="1"
                        value={cantJugadoresMax}
                        onChange={event => setCantJugadoresMax(event.target.value)}
                        required
                        disabled={loading}
                        className="w-full rounded-lg border border-amber-900/30 p-2"
                    />
                </div>

                <div>
                    <label
                        htmlFor="tiempoEstimado"
                        className="mb-1 block text-sm font-medium text-amber-900"
                    >
                        Duración (minutos)
                    </label>

                    <input
                        id="tiempoEstimado"
                        type="number"
                        min="1"
                        value={tiempoEstimado}
                        onChange={event => setTiempoEstimado(event.target.value)}
                        required
                        disabled={loading}
                        className="w-full rounded-lg border border-amber-900/30 p-2"
                    />
                </div>

            </div>

            {/* Componente reutilizable para seleccionar y previsualizar
                la imagen. Devuelve el archivo mediante onChange.
                La subida efectiva se realiza en handleSubmit. */}
            <ImageUploader
                onChange={setArchivo}
                disabled={loading}
            />

            {/* Los errores de validación o de comunicación con los servicios
                se muestran dentro del propio formulario. */}
            {error && (
                <p className="text-sm text-red-700">
                    {error}
                </p>
            )}

            {/* Acciones disponibles para el usuario. */}
            <div className="flex justify-end gap-3">

                {/* La acción de cancelar depende del contexto
                    desde el cual se utiliza el formulario. */}
                {onCancel && (
                    <Button
                        type="button"
                        onClick={onCancel}
                        disabled={loading}
                    >
                        Cancelar
                    </Button>
                )}

                <Button
                    type="submit"
                    disabled={loading}
                >
                    {loading ? "Guardando..." : "Crear juego"}
                </Button>

            </div>

        </form>
    );
}

export default GameUploader;
