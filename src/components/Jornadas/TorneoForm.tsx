
interface TorneoFormProps {
    juegosDisponibles: {
        id: string;
        titulo: string;
    }[];
    juegoTorneoId: string;
    capacidadTorneo: string;
    creandoTorneo: boolean;
    onJuegoChange: (id: string) => void;
    onCapacidadChange: (capacidad: string) => void;
    onCrear: () => void;
    onCancelar: () => void;
}

function TorneoForm({
    juegosDisponibles,
    juegoTorneoId,
    capacidadTorneo,
    creandoTorneo,
    onJuegoChange,
    onCapacidadChange,
    onCrear,
    onCancelar,
}: TorneoFormProps) {
    return (
        <div className="mt-3 space-y-3 rounded-lg border border-amber-200 bg-white p-4">
            <label className="flex flex-col gap-1">
                <span className="text-sm">Juego</span>

                <select
                    value={juegoTorneoId}
                    onChange={(e) => onJuegoChange(e.target.value)}
                    className="rounded-lg border border-amber-300 px-2 py-2"
                >
                    {juegosDisponibles.map((juego) => (
                        <option key={juego.id} value={juego.id}>
                            {juego.titulo}
                        </option>
                    ))}
                </select>
            </label>

            <label className="flex flex-col gap-1">
                <span className="text-sm">Capacidad</span>

                <input
                    type="number"
                    min="2"
                    value={capacidadTorneo}
                    onChange={(e) => onCapacidadChange(e.target.value)}
                    className="rounded-lg border border-amber-300 px-2 py-2"
                />
            </label>

            <div className="flex gap-2">
                <button
                    type="button"
                    onClick={onCrear}
                    disabled={creandoTorneo}
                    className="flex-1 rounded-lg bg-amber-700 px-4 py-2 text-white disabled:opacity-50"
                >
                    {creandoTorneo ? "Creando..." : "Crear torneo"}
                </button>

                <button
                    type="button"
                    onClick={onCancelar}
                    className="rounded-lg border px-4 py-2"
                >
                    Cancelar
                </button>
            </div>
        </div>
    );
}

export default TorneoForm;
