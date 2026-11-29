import type { Jornada } from "../../types/jornada";

interface JuegosDisponiblesProps {
    jornada: Jornada;
    encuentrosActivosPorJuego: Record<string, number>;
}

function JuegosDisponibles({
    jornada,
    encuentrosActivosPorJuego,
}: JuegosDisponiblesProps) {
    return (
        <section className="mt-6">
            <h3 className="font-bold text-lg mb-2">
                Juegos disponibles
            </h3>

            <ul className="space-y-1">
                {jornada.juegosDisponibles.map((juego) => {
                    const enUso =
                        encuentrosActivosPorJuego[juego.id] ?? 0;

                    return (
                        <li key={juego.id} className="text-stone-700">
                            🎲 {juego.titulo}

                            {enUso > 0 && (
                                <span className="text-xs text-stone-500">
                                    {" "}— {enUso}{" "}
                                    {enUso === 1
                                        ? "encuentro agendado"
                                        : "encuentros agendados"}
                                </span>
                            )}
                        </li>
                    );
                })}
            </ul>
        </section>
    );
}

export default JuegosDisponibles;
