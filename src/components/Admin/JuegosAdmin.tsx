import { useEffect, useState } from "react";
import { useAuth } from "../../hooks/useAuth";
import { obtenerJuegos, eliminarJuego } from "../../services/juegoService";
import type { Juego } from "../../types/juego";

import Spinner from "../ui/Spinner";
import GameUploader from "../Juegos/GameUploader";
import Button from "../ui/Button";

import EditGameForm from "../Juegos/EditGameForm";

function JuegosAdmin() {
    const { token } = useAuth();

    const [juegos, setJuegos] = useState<Juego[]>([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState("");

    // Controla la visibilidad del formulario de creación.
    const [mostrarFormulario, setMostrarFormulario] = useState(false);

    // Identifica el juego que se está editando.
    // null indica que ningún formulario de edición está abierto.
    const [juegoEnEdicion, setJuegoEnEdicion] = useState<string | null>(null);



    // Carga inicial del catálogo de juegos.
    useEffect(() => {
        async function cargarJuegos() {
            try {
                const data = await obtenerJuegos();
                setJuegos(data);
            } catch (error) {
                setError(error instanceof Error ? error.message : "No se pudieron cargar los juegos");
            } finally {
                setCargando(false);
            }
        }

        cargarJuegos();
    }, []);

    /**
     * Incorpora el nuevo juego a la lista local.
     *
     * No necesitamos volver a consultar el catálogo porque GameUploader
     * nos entrega el juego completo que acaba de devolver el backend.
     */
    function handleCreated(juego: Juego) {
        setJuegos(juegosActuales => [...juegosActuales, juego]);
        setMostrarFormulario(false);
    }

    /**
 * Actualiza el juego modificado en la lista local.
 *
 * El formulario devuelve el objeto actualizado por el backend,
 * por lo que no necesitamos volver a consultar todo el catálogo.
 */
    function handleUpdated(juegoActualizado: Juego) {
        setJuegos(juegosActuales =>
            juegosActuales.map(juego =>
                juego._id === juegoActualizado._id
                    ? juegoActualizado
                    : juego
            )
        );

        setJuegoEnEdicion(null);
    }



    async function handleEliminar(juego: Juego) {
        const confirmar = window.confirm(
            `¿Querés dar de baja el juego "${juego.titulo}"?`
        );

        if (!confirmar || !token) return;

        try {
            const juegoActualizado = await eliminarJuego(juego._id, token);

            setJuegos(juegosActuales =>
                juegosActuales.map(j =>
                    j._id === juego._id ? juegoActualizado : j
                )
            );
        } catch (error) {
            window.alert(
                error instanceof Error ? error.message : "No se pudo dar de baja el juego"
            );
        }
    }

    if (cargando) return <Spinner />;

    if (error) {
        return <p className="text-red-700">{error}</p>;
    }


// El panel de administración muestra solamente juegos activos.
// Los dados de baja se conservan en la base de datos, pero no aparecen en el listado.
const juegosActivos = juegos.filter(juego => juego.estado === "activo");


    return (
        <div className="flex flex-col gap-6">

            {/* Acciones generales de administración del catálogo. */}
            <div className="flex justify-end">
                <Button
                    type="button"
                    onClick={() => setMostrarFormulario(!mostrarFormulario)}
                >
                    {mostrarFormulario ? "Cerrar formulario" : "Agregar juego"}
                </Button>
            </div>

            {/* El formulario se muestra solamente cuando el administrador
                solicita incorporar un nuevo juego al catálogo. */}
            {mostrarFormulario && (
                <section className="rounded-lg border border-amber-900/20 bg-white/70 p-4">
                    <h3 className="mb-4 text-xl font-bold text-amber-950">
                        Nuevo juego
                    </h3>

                    <GameUploader
                        onCreated={handleCreated}
                        onCancel={() => setMostrarFormulario(false)}
                    />
                </section>
            )}

            {juegosActivos.length === 0 ? (
                <p className="text-amber-900">
                    No hay juegos registrados.
                </p>
            ) : (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                   {juegosActivos.map(juego => (
                        <article
                            key={juego._id}
                            className="flex flex-col rounded-lg border border-amber-900/20 bg-white/70 p-4"
                        >
                            {juego.imagen && (
                                <img
                                    src={juego.imagen}
                                    alt={juego.titulo}
                                    className="mb-3 h-40 w-full rounded-lg object-cover"
                                />
                            )}

                            <div className="flex items-start justify-between gap-2">
                                <h3 className="text-lg font-bold text-amber-950">
                                    {juego.titulo}
                                </h3>

                                <span
                                    className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${juego.estado === "activo"
                                            ? "bg-green-100 text-green-800"
                                            : "bg-red-100 text-red-800"
                                        }`}
                                >
                                    {juego.estado}
                                </span>
                            </div>

                            {/* Si el juego está seleccionado, mostramos el formulario de edición.
                             En caso contrario, mostramos sus datos y acciones habituales. */}
                            {juegoEnEdicion === juego._id ? (

                                <div className="mt-4">
                                    <EditGameForm
                                        juego={juego}
                                        onUpdated={handleUpdated}
                                        onCancel={() => setJuegoEnEdicion(null)}
                                    />
                                </div>

                            ) : (

                                <>
                                    <p className="mt-2 text-sm text-gray-700">
                                        {juego.descripcion}
                                    </p>

                                    <div className="mt-3 text-sm text-gray-700">
                                        <p>
                                            <strong>Jugadores:</strong>{" "}
                                            {juego.cantJugadoresMin} a {juego.cantJugadoresMax}
                                        </p>

                                        <p>
                                            <strong>Duración estimada:</strong>{" "}
                                            {juego.tiempoEstimado} minutos
                                        </p>
                                    </div>

                                    {juego.estado === "activo" && (
                                        <div className="mt-4 flex justify-end gap-2">

                                            <Button
                                                type="button"
                                                onClick={() => {
                                                    setMostrarFormulario(false);
                                                    setJuegoEnEdicion(juego._id);
                                                }}
                                            >
                                                Editar
                                            </Button>

                                            <button
                                                type="button"
                                                onClick={() => handleEliminar(juego)}
                                                className="rounded-lg bg-red-700 px-4 py-2 text-sm font-semibold text-white hover:bg-red-800"
                                            >
                                                Dar de baja
                                            </button>

                                        </div>
                                    )}
                                </>

                            )}
                        </article>
                    ))}
                </div>
            )}
        </div>
    );
}

export default JuegosAdmin;