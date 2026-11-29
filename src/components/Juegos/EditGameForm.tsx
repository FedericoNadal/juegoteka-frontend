import { useState } from "react";

import { useAuth } from "../../hooks/useAuth";

import { actualizarJuego } from "../../services/juegoService";
import { subirImagen } from "../../services/cloudinaryService";

import type { Juego } from "../../types/juego";

import ImageUploader from "../ui/ImageUploader";
import Button from "../ui/Button";

/**
 * Propiedades que recibe el componente.
 *
 * juego contiene los datos actuales que se quieren modificar.
 * onUpdated comunica al componente padre que la actualización terminó.
 * onCancel permite cerrar el formulario sin guardar cambios.
 */
interface EditGameFormProps {
    juego: Juego;
    onUpdated: (juego: Juego) => void;
    onCancel?: () => void;
}

/**
 * Formulario para modificar un juego existente del catálogo.
 *
 * A diferencia de GameUploader, no exige seleccionar una imagen nueva:
 * si el administrador no elige otra, se conserva la URL actual.
 *
 * La actualización se realiza al confirmar el formulario.
 */
function EditGameForm({
    juego,
    onUpdated,
    onCancel
}: EditGameFormProps) {

    // Recuperamos el token para autenticar las operaciones.
    const { token } = useAuth();

    // Inicializamos los campos con los datos actuales del juego.
    const [titulo, setTitulo] = useState(juego.titulo);
    const [descripcion, setDescripcion] = useState(juego.descripcion);
    const [reglamento, setReglamento] = useState(juego.reglamento);

    // Los inputs numéricos mantienen sus valores como strings.
    const [cantJugadoresMin, setCantJugadoresMin] =
        useState(String(juego.cantJugadoresMin));

    const [cantJugadoresMax, setCantJugadoresMax] =
        useState(String(juego.cantJugadoresMax));

    const [tiempoEstimado, setTiempoEstimado] =
        useState(String(juego.tiempoEstimado));

    // Solo guardamos un archivo si el administrador selecciona una imagen nueva.
    const [archivo, setArchivo] = useState<File | null>(null);

    // Estados para controlar el envío y mostrar errores.
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    /**
     * Procesa el envío del formulario.
     *
     * Si existe una imagen nueva, primero la sube a Cloudinary.
     * Si no existe, conserva la imagen que ya tenía el juego.
     * Finalmente envía todos los datos actualizados al backend.
     */
    async function handleSubmit(
        event: React.FormEvent<HTMLFormElement>
    ) {
        event.preventDefault();

        if (!token) {
            setError("Necesitás iniciar sesión para editar un juego.");
            return;
        }

        const minimo = Number(cantJugadoresMin);
        const maximo = Number(cantJugadoresMax);
        const tiempo = Number(tiempoEstimado);

        // Validamos la consistencia de los datos numéricos.
        if (minimo < 1 || maximo < minimo || tiempo < 1) {
            setError("Revisá las cantidades de jugadores y el tiempo estimado.");
            return;
        }

        setLoading(true);
        setError(null);

        try {

            // Por defecto conservamos la imagen actual.
            let imagen = juego.imagen || "";

            // Solo subimos una imagen cuando se seleccionó un archivo nuevo.
            if (archivo) {
                const respuestaImagen = await subirImagen(
                    archivo,
                    "juego",
                    token
                );

                imagen = respuestaImagen.secure_url;
            }

            // Enviamos los datos modificados al backend.
            const juegoActualizado = await actualizarJuego(
                juego._id,
                {
                    titulo: titulo.trim(),
                    imagen,
                    descripcion: descripcion.trim(),
                    reglamento: reglamento.trim(),
                    cantJugadoresMin: minimo,
                    cantJugadoresMax: maximo,
                    tiempoEstimado: tiempo
                },
                token
            );

            // Comunicamos el resultado al componente padre.
            onUpdated(juegoActualizado);

        } catch (error) {

            console.error("Error al actualizar juego:", error);

            setError(
                error instanceof Error
                    ? error.message
                    : "No se pudo actualizar el juego."
            );

        } finally {

            setLoading(false);

        }
    }

    return (
        <form
            onSubmit={handleSubmit}
            className="flex flex-col gap-4 rounded-lg bg-amber-50/50 p-2"
        >

            {/* Nombre identificatorio del juego. */}
            <div>
                <label
                    htmlFor={`titulo-${juego._id}`}
                    className="mb-1 block font-medium text-amber-900"
                >
                    Nombre del juego
                </label>

                <input
                    id={`titulo-${juego._id}`}
                    type="text"
                    value={titulo}
                    onChange={event => setTitulo(event.target.value)}
                    required
                    disabled={loading}
                    className="w-full rounded-lg border border-amber-900/30 p-2"
                />
            </div>

            {/* Descripción breve del juego. */}
            <div>
                <label
                    htmlFor={`descripcion-${juego._id}`}
                    className="mb-1 block font-medium text-amber-900"
                >
                    Descripción
                </label>

                <textarea
                    id={`descripcion-${juego._id}`}
                    value={descripcion}
                    onChange={event => setDescripcion(event.target.value)}
                    required
                    disabled={loading}
                    rows={3}
                    className="w-full rounded-lg border border-amber-900/30 p-2"
                />
            </div>

            {/* Reglamento completo que consultarán los jugadores. */}
            <div>
                <label
                    htmlFor={`reglamento-${juego._id}`}
                    className="mb-1 block font-medium text-amber-900"
                >
                    Reglamento
                </label>

                <textarea
                    id={`reglamento-${juego._id}`}
                    value={reglamento}
                    onChange={event => setReglamento(event.target.value)}
                    required
                    disabled={loading}
                    rows={6}
                    className="w-full rounded-lg border border-amber-900/30 p-2"
                />
            </div>

            {/* Datos numéricos del juego. */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

                <div>
                    <label
                        htmlFor={`minimo-${juego._id}`}
                        className="mb-1 block text-sm font-medium text-amber-900"
                    >
                        Mínimo de jugadores
                    </label>

                    <input
                        id={`minimo-${juego._id}`}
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
                        htmlFor={`maximo-${juego._id}`}
                        className="mb-1 block text-sm font-medium text-amber-900"
                    >
                        Máximo de jugadores
                    </label>

                    <input
                        id={`maximo-${juego._id}`}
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
                        htmlFor={`tiempo-${juego._id}`}
                        className="mb-1 block text-sm font-medium text-amber-900"
                    >
                        Duración (minutos)
                    </label>

                    <input
                        id={`tiempo-${juego._id}`}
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

            {/* Permite reemplazar la imagen actual.
                Si no se selecciona otra, se conserva la existente. */}
            <ImageUploader
                imagenActual={juego.imagen}
                onChange={setArchivo}
                disabled={loading}
            />

            {/* Errores de validación o comunicación con los servicios. */}
            {error && (
                <p className="text-sm text-red-700">
                    {error}
                </p>
            )}

            {/* Acciones disponibles para el administrador. */}
            <div className="flex justify-end gap-3">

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
                    {loading ? "Guardando..." : "Guardar cambios"}
                </Button>

            </div>

        </form>
    );
}

export default EditGameForm;