import { useEffect, useState } from "react";
import Deck from "./Deck";
import MessageCard from "./MessageCard";
import { useAuth } from "../../hooks/useAuth";
import { confirmarParticipacion } from "../../services/encuentroService";
import {
    obtenerMensajesRecibidos,
    eliminarMensaje
} from "../../services/mensajeService";

import { obtenerJugadores, obtenerJuegotekas } from "../../services/usuarioService";
import type { Usuario } from "../../types/usuario";
import type { Mensaje } from "../../types/mensaje";
import Spinner from "../ui/Spinner";

interface MazoPanelProps {
    onResponder: (idRemitente: string) => void;
}

function MazoPanel({ onResponder }: MazoPanelProps) {

    const { usuario, token } = useAuth();
    const [mensajes, setMensajes] = useState<Mensaje[]>([]);
    const [indiceActual, setIndiceActual] = useState(0);
    const [cargandoMensajes, setCargandoMensajes] = useState(true);
    const [usuarios, setUsuarios] = useState<Usuario[]>([]);


  useEffect(() => {
    async function cargarDatos() {
        if (!usuario || !token) {
            setCargandoMensajes(false);
            return;
        }

        try {
            const respuesta = await obtenerMensajesRecibidos(usuario.id, token);
            setMensajes(respuesta.mensajes);
        } catch (error) {
            console.error("No se pudieron cargar los mensajes:", error);
        } finally {
            setCargandoMensajes(false);
        }

        try {
            const [jugadores, juegotekas] = await Promise.all([
                obtenerJugadores(token),
                obtenerJuegotekas(token)
            ]);

            setUsuarios([...jugadores, ...juegotekas]);
        } catch (error) {
            console.error("No se pudieron cargar los usuarios:", error);
        }
    }

    cargarDatos();
}, [usuario, token]);


    function siguienteMensaje() {
        if (mensajes.length === 0) return;
        setIndiceActual((indiceActual + 1) % mensajes.length);
    }

    function quitarMensajeDeLista(idMensaje: string) {
        const nuevos = mensajes.filter((m) => m._id !== idMensaje);
        setMensajes(nuevos);
        setIndiceActual(nuevos.length === 0 ? 0 : Math.min(indiceActual, nuevos.length - 1));
    }

    async function eliminarMensajeActual(idMensaje: string) {
        if (!token) return;
        try {
            await eliminarMensaje(idMensaje, token);
            quitarMensajeDeLista(idMensaje);
        } catch (error) {
            console.error("No se pudo eliminar el mensaje:", error);
        }
    }

 async function confirmarDesafioActual(idEncuentro: string) {
    if (!token || !usuario) return;

    const mensajeActual = mensajes[indiceActual];
    if (!mensajeActual) return;

    try {
        await confirmarParticipacion(idEncuentro, usuario.id, token);
        await eliminarMensajeActual(mensajeActual._id);

        alert("¡Desafío aceptado! Ya estás participando del encuentro.");
    } catch (error) {
        console.error("No se pudo confirmar la participación:", error);

        alert(
            "No se pudo aceptar el desafío.\n\n" +
            "Recordá que tenés que estar inscripto en la jornada correspondiente."
        );
    }
}

   /* const remitente = usuarios.find(
    (u) => u.id === mensajes[indiceActual]?.remitente
);*/

const remitenteNombre = usuarios.find(
    (u) => u.id === mensajes[indiceActual]?.remitente
)?.userName || "Remitente desconocido";
    ///////////////////////////////////////////////////
if (cargandoMensajes) {
    return (
        <div className="flex justify-center py-12">
            <Spinner size="lg" label="Cargando mensajes..." />
        </div>
    );
}
   return (
    <>


        {mensajes.length > 0 && (
            <div className="flex justify-center">
                <MessageCard
    mensaje={mensajes[indiceActual]}
    remitenteNombre={remitenteNombre}
    onDelete={eliminarMensajeActual}
    onConfirm={confirmarDesafioActual}
    onResponder={onResponder}
/>
            </div>
        )}

        <Deck
            onDraw={siguienteMensaje}
            cantidad={mensajes.length}
        />
    </>
);
}

export default MazoPanel;