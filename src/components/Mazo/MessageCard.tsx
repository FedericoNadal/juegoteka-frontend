import Button from "../ui/Button";
import type { Mensaje } from "../../types/mensaje";

interface MessageCardProps {
    mensaje: Mensaje;
    remitenteNombre: string;
    onDelete: (idMensaje: string) => void;
    onConfirm: (idEncuentro: string) => void;
    onResponder: (idRemitente: string) => void;
}

function MessageCard({
    mensaje,
    remitenteNombre,
    onDelete,
    onConfirm,
    onResponder
}: MessageCardProps) {
    const esDesafioConfirmable =
        mensaje.tipo === "notificacionEncuentro" && !!mensaje.referencia;

    function manejarAccionPrincipal() {
        if (esDesafioConfirmable) {
            onConfirm(mensaje.referencia!);
            return;
        }

        if (mensaje.tipo === "general") {
            const idRemitente = typeof mensaje.remitente === "object"
                ? (mensaje.remitente as any)._id || (mensaje.remitente as any).id
                : mensaje.remitente;

            if (idRemitente) {
                onResponder(idRemitente);
            }
            return;
        }

        console.warn(`Tipo de mensaje sin acción definida: ${mensaje.tipo}`);
    }

    const fotoRemitente = typeof mensaje.remitente === "object"
        ? ((mensaje.remitente as any).fotoUrl || (mensaje.remitente as any).avatar)
        : null;

    const imagenCarta =
        mensaje.imagen?.trim() ||
        fotoRemitente ||
        "https://placehold.co/400x260/292524/fbbf24?text=JueGoTeKas";

    const fechaMensaje = new Date(mensaje.createdAt);

    const fechaFormateada = fechaMensaje.toLocaleString("es-AR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
    });

    const etiquetaTipo = esDesafioConfirmable
        ? "Desafío"
        : mensaje.tipo === "general"
            ? "mensaje"
            : mensaje.tipo;

    return (
        <article
            className="
                w-80
                rounded-2xl
                bg-gradient-to-b from-zinc-900 via-stone-900 to-zinc-950
                p-2
                border-2
                border-amber-500/80
                shadow-[0_12px_28px_-6px_rgba(0,0,0,0.75),0_0_0_1px_rgba(245,158,11,0.25)]
                flex
                flex-col
                justify-between
                select-none
            "
        >
            {/* Marco interior tipo carta */}
            <div className="flex flex-col flex-1 rounded-xl bg-[#e7d7b1] p-2.5 border border-amber-950/70 shadow-inner">
                {/* Barra superior del remitente) */}
                <div className="
                    flex items-center justify-between gap-2
                    px-2.5 py-1.5 mb-2
                    rounded-md
                    bg-gradient-to-r from-amber-100 via-[#f6ebd2] to-amber-100
                    border-2 border-amber-900/70
                    shadow-sm
                ">
                    <span className="font-title text-sm font-bold tracking-wide text-stone-900 truncate">
                        {remitenteNombre}
                    </span>

                </div>

                {/* Ilustración principal */}
                <div className="
                    relative
                    h-44
                    w-full
                    rounded-md
                    overflow-hidden
                    border-2
                    border-amber-900/80
                    bg-stone-800
                    shadow-[inset_0_2px_6px_rgba(0,0,0,0.65)]
                    mb-2
                ">
                    <img
                        src={imagenCarta}
                        alt="Ilustración de la carta"
                        className="w-full h-full object-cover"
                        onError={(e) => {
                            (e.target as HTMLImageElement).src =
                                "https://placehold.co/400x260/292524/fbbf24?text=Juegoteka";
                        }}
                    />
                </div>

                {/* Type Line (Barra intermedia con tipo y fecha/timestamp) */}
                <div className="
                    flex items-center justify-between
                    px-2.5 py-1 mb-2
                    rounded
                    bg-gradient-to-r from-stone-800 via-stone-700 to-stone-800
                    border border-amber-500/50
                    text-[11px] font-medium text-amber-200/90
                ">
                    <span className="uppercase tracking-wider text-[10px] text-amber-400 font-semibold">
                        {etiquetaTipo}
                    </span>
                    <time dateTime={mensaje.createdAt} className="tabular-nums">
                        {fechaFormateada}
                    </time>
                </div>

                {/* Text Box (Caja de texto / reglas de la carta) */}
                {/* Text Box (Caja de texto / reglas de la carta) */}
<div className="
    min-h-28
    max-h-28
    overflow-y-auto
    overscroll-contain
    rounded-md
    border-2
    border-amber-900/50
    bg-gradient-to-b from-[#fbf3e0] to-[#efe0be]
    p-3
    mb-2.5
    shadow-[inset_0_1px_4px_rgba(120,53,15,0.2)]
">
    <p className="
        text-xs
        sm:text-sm
        leading-relaxed
        text-stone-900
        whitespace-pre-line
    ">
        {mensaje.contenido}
    </p>
</div>

                {/* Footer / Acciones */}
                <div className="
                    flex items-center justify-between gap-2
                    pt-2
                    border-t border-amber-900/25
                ">
                    <Button onClick={manejarAccionPrincipal}>
                        {"↩"}
                    </Button>

                    <Button onClick={() => onDelete(mensaje._id)}>
                        {"\u{1F5D1}"}
                    </Button>
                </div>
            </div>
        </article>
    );
}

export default MessageCard;