import type { Jornada } from "../../types/jornada";

interface JornadaInfoProps {
    jornada: Jornada;
    esJugador: boolean;
    esJuegotekaPropietaria: boolean;
    estaInscripto: boolean | undefined;
    inscribiendo: boolean;
    cancelando: boolean;
    onInscripcion: () => void;
    onCancelarJornada: () => void;
}

function JornadaInfo({
    jornada,
    esJugador,
    esJuegotekaPropietaria,
    estaInscripto,
    inscribiendo,
    cancelando,
    onInscripcion,
    onCancelarJornada,
}: JornadaInfoProps) {
    return (
        <>
            <section className="space-y-3">
                <div>
                    <strong>📅 Fecha:</strong>{" "}
                    {new Date(jornada.fechaHora).toLocaleString(
                        "es-AR",
                        {
                            dateStyle: "medium",
                            timeStyle: "short",
                        }
                    )}
                </div>

                <div>
                    <strong>💰 Inscripción:</strong>{" "}
                    ${jornada.precioInscripcion}
                </div>

                <div>
                    <strong>👥 Capacidad:</strong>{" "}
                    {jornada.jugadoresInscriptos.length}
                    {" / "}
                    {jornada.capacidad}
                </div>

                <div>
                    <strong>🎲 Juegoteka:</strong>{" "}
                    {jornada.Juegoteka.nombre}
                </div>
            </section>

            {esJugador && (
                <button
                    onClick={onInscripcion}
                    disabled={inscribiendo}
                    className="
                        w-full
                        mt-8
                        rounded-lg
                        bg-amber-700
                        text-white
                        py-3
                        font-semibold
                        hover:bg-amber-800
                        disabled:opacity-50
                        disabled:cursor-not-allowed
                    "
                >
                    {inscribiendo
                        ? "Procesando..."
                        : estaInscripto
                            ? "Desinscribirme"
                            : "Inscribirme"}
                </button>
            )}

            {esJuegotekaPropietaria && (
                <button
                    type="button"
                    onClick={onCancelarJornada}
                    disabled={cancelando}
                    className="
                        w-full
                        mt-3
                        rounded-lg
                        border
                        border-red-400
                        text-red-700
                        py-3
                        font-semibold
                        hover:bg-red-50
                        disabled:opacity-50
                        disabled:cursor-not-allowed
                    "
                >
                    {cancelando ? "Cancelando..." : "Cancelar jornada"}
                </button>
            )}
        </>
    );
}

export default JornadaInfo;
