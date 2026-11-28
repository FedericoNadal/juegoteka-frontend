interface JugadorInscripto {
    id: string;
    userName: string;
}

interface JuegoDisponible {
    id: string;
    titulo: string;
}

interface JugadoresInscriptosProps {
    jugadores: JugadorInscripto[];
    juegosDisponibles: JuegoDisponible[];
    usuarioId?: string;
    esJugador: boolean;
    estaInscripto: boolean;
    juegoSeleccionadoId: string;
    desafiando: string | null;
    onJuegoChange: (id: string) => void;
    onDesafiar: (idJugador: string) => void;
}

function JugadoresInscriptos({
    jugadores,
    juegosDisponibles,
    usuarioId,
    esJugador,
    estaInscripto,
    juegoSeleccionadoId,
    desafiando,
    onJuegoChange,
    onDesafiar,
}: JugadoresInscriptosProps) {
    return (
        <section className="mt-6">
            <h3 className="font-bold text-lg mb-2">
                Inscriptos
            </h3>

            {esJugador && estaInscripto &&
                juegosDisponibles.length > 0 && (
                    <div className="mb-3">
                        <label className="text-sm text-stone-600">
                            Juego para desafiar:{" "}
                            <select
                                value={juegoSeleccionadoId}
                                onChange={(e) => onJuegoChange(e.target.value)}
                                className="border border-amber-300 rounded px-2 py-1"
                            >
                                {juegosDisponibles.map((juego) => (
                                    <option key={juego.id} value={juego.id}>
                                        {juego.titulo}
                                    </option>
                                ))}
                            </select>
                        </label>
                    </div>
                )}

            {jugadores.length === 0 ? (
                <p className="text-stone-500">
                    Todavía no hay jugadores inscriptos.
                </p>
            ) : (
                <ul className="space-y-2">
                    {jugadores.map((jugador) => {
                        const esUnoMismo =
                            usuarioId &&
                            String(jugador.id) === String(usuarioId);

                        return (
                            <li
                                key={jugador.id}
                                className="flex items-center justify-between"
                            >
                                <span>👤 {jugador.userName}</span>

                                {esJugador && estaInscripto && !esUnoMismo && (
                                    <button
                                        type="button"
                                        onClick={() => onDesafiar(jugador.id)}
                                        disabled={desafiando === jugador.id}
                                        className="
                                            text-sm rounded bg-amber-700
                                            text-white px-3 py-1
                                            hover:bg-amber-800
                                            disabled:opacity-50
                                        "
                                    >
                                        {desafiando === jugador.id
                                            ? "Enviando..."
                                            : "Desafiar"}
                                    </button>
                                )}
                            </li>
                        );
                    })}
                </ul>
            )}
        </section>
    );
}

export default JugadoresInscriptos;