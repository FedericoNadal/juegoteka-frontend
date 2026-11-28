import type { Jornada } from "../../types/jornada";

import { useEffect, useState } from "react";

import { useAuth } from "../../hooks/useAuth";
import {
    inscribirseEnJornada,
    cancelarInscripcionJornada,
    crearDesafioEnJornada,
    cancelarJornada,
    obtenerJornadaPorId,
} from "../../services/jornadaService";

import {
    invitarJugadorAEncuentro, inscribirseEnEncuentro, cancelarInscripcionEncuentro
} from "../../services/encuentroService";
import JornadaInfo from "./JornadaInfo";
import JuegosDisponibles from "./JuegosDisponibles";
import TorneoForm from "./TorneoForm";
import EncuentrosList from "./EncuentrosList";
import JugadoresInscriptos from "./JugadoresInscriptos";


interface JornadaOffCanvasProps {
    jornada: Jornada | null;
    onClose: () => void;
    onJornadaActualizada: (
        jornada: Jornada
    ) => void;
}

function JornadaOffCanvas({
    jornada,
    onClose,
    onJornadaActualizada,
}: JornadaOffCanvasProps) {

    const { token, usuario } = useAuth();

    const [inscribiendo, setInscribiendo] =
        useState(false);

    const [cancelando, setCancelando] =
        useState(false);
    const [error, setError] =
        useState<string | null>(null);

    // Id del jugador al que se le está enviando un desafío en este momento
    // (para deshabilitar solo ese botón, no todos).
    const [desafiando, setDesafiando] =
        useState<string | null>(null);

    const [creandoTorneo, setCreandoTorneo] =
        useState(false);

    const [mostrarFormularioTorneo, setMostrarFormularioTorneo] =
        useState(false);

    const [juegoTorneoId, setJuegoTorneoId] =
        useState("");

    const [capacidadTorneo, setCapacidadTorneo] =
        useState("4");

    // Juego elegido para el próximo desafío. Se inicializa con el
    // primer juego disponible de la jornada, si existe.
    const [juegoSeleccionadoId, setJuegoSeleccionadoId] =
        useState<string>("");

    useEffect(() => {
        const primerJuego =
            jornada?.juegosDisponibles[0]?.id ?? "";

        setJuegoSeleccionadoId(primerJuego);
        setJuegoTorneoId(primerJuego);
    }, [jornada]);

    // Si no hay jornada seleccionada, no mostramos nada
    if (!jornada) {
        return null;
    }

    const estaInscripto =
        usuario &&
        jornada.jugadoresInscriptos.some(
            (jugador) =>
                String(jugador.id) === String(usuario.id)
        );

    const esJugador = usuario?.rol === "jugador";
    const esJuegoteka = usuario?.rol === "juegoteka";

    const esJuegotekaPropietaria =
        esJuegoteka &&
        String(jornada.Juegoteka.id) === String(usuario.id);



    // Encuentros activos por juego, para visibilizar contención de tableros
    // físicos sin exponer participantes. Se calcula sobre jornada.encuentros
    // COMPLETO (no encuentrosVisibles): el uso del tablero es real para todos,
    // aunque el jugador no pueda ver el detalle de cada desafío ajeno.
    const encuentrosActivosPorJuego = jornada.encuentros
        .filter((e) => e.estado !== "cancelado" && e.estado !== "finalizado")
        .reduce<Record<string, number>>((acc, encuentro) => {
            const idJuego = encuentro.juego?.[0]?.id_juego;
            if (!idJuego) return acc;
            acc[idJuego] = (acc[idJuego] ?? 0) + 1;
            return acc;
        }, {});



    const handleInscripcion = async () => {

        if (!token) {

            setError(
                "Necesitás iniciar sesión para realizar esta acción."
            );

            return;
        }

        setInscribiendo(true);
        setError(null);

        try {

            let jornadaActualizada: Jornada;

            if (estaInscripto) {

                jornadaActualizada =
                    await cancelarInscripcionJornada(
                        token,
                        jornada._id
                    );

            } else {

                jornadaActualizada =
                    await inscribirseEnJornada(
                        jornada._id,
                        token
                    );
            }

            onJornadaActualizada(
                jornadaActualizada
            );

        } catch (error) {

            console.error(
                "Error al modificar inscripción:",
                error
            );

            setError(
                error instanceof Error
                    ? error.message
                    : "No se pudo modificar la inscripción."
            );

        } finally {

            setInscribiendo(false);

        }
    };



    /**
     * Envía un desafío a un jugador inscripto en esta jornada.
     *
     * Es un proceso en dos pasos porque crear el encuentro no
     * genera la notificación por sí solo: recién se dispara al
     * agregar al jugador desafiado como participante nuevo.
     */
    const handleDesafiar = async (idJugadorDesafiado: string) => {

        if (!token) {
            setError(
                "Necesitás iniciar sesión para realizar esta acción."
            );

            return;
        }

        const juego = jornada.juegosDisponibles.find(
            (j) => j.id === juegoSeleccionadoId
        );

        if (!juego) {
            setError(
                "Elegí un juego antes de enviar el desafío."

            );
            return;
        }

        setDesafiando(idJugadorDesafiado);
        setError(null);

        try {

            // Paso 1: crear el encuentro vacío en la jornada
            const jornadaConNuevoEncuentro =
                await crearDesafioEnJornada(
                    jornada._id,
                    {
                        id_juego: juego.id,
                        nombre: juego.titulo,
                        imagen: juego.imagen
                    },
                    2,
                    token
                );
            const encuentros =
                jornadaConNuevoEncuentro.encuentros;

            const encuentroCreado =
                encuentros[encuentros.length - 1];

            await invitarJugadorAEncuentro(
                encuentroCreado._id,
                idJugadorDesafiado,
                token
            );


            onJornadaActualizada(
                jornadaConNuevoEncuentro
            );

        } catch (error) {

            console.error(
                "Error al enviar desafío:",
                error
            );

            setError(
                error instanceof Error
                    ? error.message
                    : "No se pudo enviar el desafío."
            );

        } finally {

            setDesafiando(null);

        }
    };

    const handleCancelarJornada = async () => {
        if (!token) {
            setError(
                "Necesitás iniciar sesión para realizar esta acción."
            );
            return;
        }

        setCancelando(true);
        setError(null);

        try {
            await cancelarJornada(jornada._id, token);

            const jornadaActualizada =
                await obtenerJornadaPorId(jornada._id);

            onJornadaActualizada(jornadaActualizada);
            onClose();

        } catch (error) {
            console.error(
                "Error al cancelar jornada:",
                error
            );

            setError(
                error instanceof Error
                    ? error.message
                    : "No se pudo cancelar la jornada."
            );

        } finally {
            setCancelando(false);
        }
    };

    //////////////////
    const handleCrearTorneo = async () => {
        if (!token) {
            setError(
                "Necesitás iniciar sesión para realizar esta acción."
            );
            return;
        }

        const juego =
            jornada.juegosDisponibles.find(
                (j) => j.id === juegoTorneoId
            );

        if (!juego) {
            setError(
                "Elegí un juego para el torneo."
            );
            return;
        }

        setCreandoTorneo(true);
        setError(null);

        try {
            const jornadaActualizada =
                await crearDesafioEnJornada(
                    jornada._id,
                    {
                        id_juego: juego.id,
                        nombre: juego.titulo,
                        imagen: juego.imagen
                    },
                    Number(capacidadTorneo),
                    token
                );

            onJornadaActualizada(
                jornadaActualizada
            );

            setMostrarFormularioTorneo(false);

        } catch (error) {
            console.error(
                "Error al crear torneo:",
                error
            );

            setError(
                error instanceof Error
                    ? error.message
                    : "No se pudo crear el torneo."
            );

        } finally {
            setCreandoTorneo(false);
        }
    };

       ///////////////////////
    const handleInscribirseEnTorneo = async (idEncuentro: string) => {
        if (!token || !usuario) return;

        try {

            await inscribirseEnEncuentro(
                idEncuentro,
                usuario.id,
                token
            );

            const jornadaActualizada =
                await obtenerJornadaPorId(jornada._id);

            onJornadaActualizada(jornadaActualizada);
        } catch (error) {
            console.error(
                "Error al inscribirse en el torneo:",
                error
            );

            setError(
                error instanceof Error
                    ? error.message
                    : "No se pudo realizar la inscripción"
            );
        }
    };
    /////////////////////////
    // NUEVO: espejo de handleInscribirseEnTorneo. Solo válida para torneos
    // (así lo exige encuentroService.cancelarInscripcionJugador en el backend);
    // el idJugador no se envía, el backend lo toma de req.user.id.
    const handleDesinscribirseDeTorneo = async (idEncuentro: string) => {
        if (!token || !usuario) return;

        try {
            await cancelarInscripcionEncuentro(
                idEncuentro,
                token
            );

            const jornadaActualizada =
                await obtenerJornadaPorId(jornada._id);

            onJornadaActualizada(jornadaActualizada);
        } catch (error) {
            console.error(
                "Error al desinscribirse del torneo:",
                error
            );

            setError(
                error instanceof Error
                    ? error.message
                    : "No se pudo cancelar la inscripción"
            );
        }
    };
    /////////////////////////
    return (
        <>
            {/* Fondo oscuro */}
            <div
                className="
                    fixed
                    inset-0
                    bg-black/40
                    z-40
                "
                onClick={onClose}
            />

            {/* Panel */}
            <aside
                className="
                    fixed
                    top-0
                    right-0
                    z-50
                    h-full
                    w-full
                    sm:w-[450px]
                    bg-amber-50
                    shadow-2xl
                    overflow-y-auto
                    p-6
                "
            >

                {/* Encabezado */}
                <div className="flex justify-between items-start mb-6">
                   
                   
                    <div>
                       
                        <p className="text-sm text-stone-500">
                            Jornada
                        </p>

                        <h2 className="text-2xl font-bold text-stone-800">
                            {jornada.nombre}
                        </h2>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Cerrar jornada"
                        className="
                        flex
                        h-9
                        w-9
                        shrink-0
                        items-center
                        justify-center
                        rounded-full
                        text-2xl
                        leading-none
                        text-stone-600
                        hover:bg-amber-200
                        hover:text-stone-900
                        transition-colors
                            "
                        >
                        ×
                    </button>
                   
                    </div>
                    {error && (
                        <p className="mt-4 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-700">
                            {error}
                        </p>
                    )}
                
                <JornadaInfo
                    jornada={jornada}
                    esJugador={!!esJugador}
                    esJuegotekaPropietaria={!!esJuegotekaPropietaria}
                    estaInscripto={!!estaInscripto}
                    inscribiendo={inscribiendo}
                    cancelando={cancelando}
                    onInscripcion={handleInscripcion}
                    onCancelarJornada={handleCancelarJornada}
                />

                {/* Juegos */}
                <JuegosDisponibles
                    jornada={jornada}
                    encuentrosActivosPorJuego={encuentrosActivosPorJuego}
                />

                {/* Encuentros */}
                <section className="mt-6">

                    <h3 className="font-bold text-lg mb-2">
                        Encuentros
                    </h3>
                    {esJuegotekaPropietaria && (
                        <>
                            {!mostrarFormularioTorneo ? (
                                <button
                                    type="button"
                                    onClick={() =>
                                        setMostrarFormularioTorneo(true)
                                    }
                                    className="
                                             mt-3
                                             w-full
                                             rounded-lg
                                             bg-amber-700
                                             px-4
                                             py-2
                                             font-semibold
                                             text-white
                                             hover:bg-amber-800
                                                "
                                >
                                    Crear torneo
                                </button>
                            ) : (
                                <TorneoForm
                                    juegosDisponibles={jornada.juegosDisponibles}
                                    juegoTorneoId={juegoTorneoId}
                                    capacidadTorneo={capacidadTorneo}
                                    creandoTorneo={creandoTorneo}
                                    onJuegoChange={setJuegoTorneoId}
                                    onCapacidadChange={setCapacidadTorneo}
                                    onCrear={handleCrearTorneo}
                                    onCancelar={() => setMostrarFormularioTorneo(false)}
                                />
                            )}
                        </>

                    )}
                    <EncuentrosList
                        encuentros={jornada.encuentros}
                        usuarioId={usuario?.id}
                        esJugador={!!esJugador}
                        esJuegotekaPropietaria={!!esJuegotekaPropietaria}
                        onInscribirse={handleInscribirseEnTorneo}
                        onDesinscribirse={handleDesinscribirseDeTorneo}
                    />
                </section>

                {/* Jugadores */}
                <JugadoresInscriptos
                    jugadores={jornada.jugadoresInscriptos}
                    juegosDisponibles={jornada.juegosDisponibles}
                    usuarioId={usuario?.id}
                    esJugador={!!esJugador}
                    estaInscripto={!!estaInscripto}
                    juegoSeleccionadoId={juegoSeleccionadoId}
                    desafiando={desafiando}
                    onJuegoChange={setJuegoSeleccionadoId}
                    onDesafiar={handleDesafiar}
                />

            </aside>
        </>
    );
}

export default JornadaOffCanvas;