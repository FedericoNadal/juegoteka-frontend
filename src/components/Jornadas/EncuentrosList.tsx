import type { Jornada } from "../../types/jornada";

interface EncuentrosListProps {
    encuentros: Jornada["encuentros"];
    usuarioId?: string;
    esJugador: boolean;
    esJuegotekaPropietaria: boolean;
    onInscribirse: (idEncuentro: string) => void;
    onDesinscribirse: (idEncuentro: string) => void;
}

function EncuentrosList({
    encuentros,
    usuarioId,
    esJugador,
    esJuegotekaPropietaria,
    onInscribirse,
    onDesinscribirse,
}: EncuentrosListProps) {
    const torneos = encuentros.filter(
        (encuentro) => encuentro.tipo === "torneo"
    );

    if (torneos.length === 0) {
        return (
            <p className="text-stone-500">
                Todavía no hay encuentros.
            </p>
        );
    }

    return (
        <ul className="space-y-2">
            {torneos.map((encuentro) => {
                const juego = encuentro.juego?.[0];

                const yaInscripto =
                    !!usuarioId &&
                    encuentro.jugadores.some(
                        (jugador) =>
                            String(jugador.id_jugador) === String(usuarioId)
                    );

                const completo =
                    encuentro.jugadores.length >= encuentro.capacidad;

                const colorBoton = yaInscripto
                    ? "bg-red-600 hover:bg-red-700"
                    : "bg-amber-700 hover:bg-amber-800";

                return (
                    <li
                        key={encuentro._id}
                        className="rounded-lg border border-amber-200 bg-white p-3"
                    >
                        <div className="flex items-start justify-between gap-3">
                            <div>
                                <p className="font-semibold text-stone-800">
                                    🏆 Torneo
                                </p>

                                {juego && (
                                    <p className="text-sm text-stone-600">
                                        {juego.nombre}
                                    </p>
                                )}

                                <p className="mt-1 text-xs text-stone-500">
                                    {encuentro.jugadores.length} /{" "}
                                    {encuentro.capacidad} jugadores
                                </p>
                            </div>

                            {esJugador && !esJuegotekaPropietaria && (
                                <button
                                    type="button"
                                    disabled={completo && !yaInscripto}
                                    onClick={() =>
                                        yaInscripto
                                            ? onDesinscribirse(encuentro._id)
                                            : onInscribirse(encuentro._id)
                                    }
                                    className={`
                                        rounded-lg px-3 py-2 text-sm font-semibold
                                        text-white disabled:cursor-not-allowed
                                        disabled:opacity-50 ${colorBoton}
                                    `}
                                >
                                    {yaInscripto
                                        ? "Desinscribirme"
                                        : completo
                                            ? "Completo"
                                            : "Inscribirme"}
                                </button>
                            )}
                        </div>
                    </li>
                );
            })}
        </ul>
    );
}

export default EncuentrosList;