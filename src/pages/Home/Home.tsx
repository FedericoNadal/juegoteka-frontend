
import Hero from "../../components/Hero/Hero";
import Panel from "../../components/ui/Panel";
import SectionTitle from "../../components/ui/SectionTitle";
import GameCatalog from "../../components/Juegos/GameCatalog";
import { useAuth } from "../../hooks/useAuth";
import {useOutletContext } from "react-router-dom";
import Button from "../../components/ui/Button";

import { useState } from "react";
import type { Juego } from "../../types/juego";
import GameUploader from "../../components/Juegos/GameUploader";





function Home() {
    const { usuario, isAuthenticated } = useAuth();
    const { abrirAuth } = useOutletContext<{
        abrirAuth: () => void;
    }>();

 const [mostrarGameUploader, setMostrarGameUploader] = useState(false);
const [actualizarCatalogo, setActualizarCatalogo] = useState(0);

// Al crear un juego, cerramos el formulario y actualizamos el catálogo.
function handleJuegoCreado(_juego: Juego) {
    setMostrarGameUploader(false);
    setActualizarCatalogo(actual => actual + 1);
}
    return (

        <main>

            <Hero
                isAuthenticated={isAuthenticated}
                onLoginClick={abrirAuth}
            />

            <Panel>

                <SectionTitle>
                    ¿Qué es Juegotekas?
                </SectionTitle>

                <p>
                    Juegotekas es una plataforma orientada a facilitar el encuentro entre personas
                    a través de los juegos de mesa. Permite explorar juegos, organizar encuentros y
                    construir una comunidad alrededor de la cultura lúdica.

                    Nace como el proyecto de cierre de la materia PROGRAMACION III de la tecnicatura en INFORMATICA APLICADA del INSPT
                    y hace uso de una API desarrollada en equipo durante la cursada
                </p>

            </Panel>


            <Panel>

                <SectionTitle>
                    Juegos
                </SectionTitle>

                {usuario?.rol === "juegoteka" && (
                    <section className="mb-6 flex flex-col gap-4">

                        <Button
                            onClick={() => setMostrarGameUploader(!mostrarGameUploader)}
                        >
                            {mostrarGameUploader
                                ? "Cancelar creación"
                                : "Incorporar un juego al catálogo"}
                        </Button>

                        {mostrarGameUploader && (
                            <GameUploader
                                onCreated={handleJuegoCreado}
                                onCancel={() => setMostrarGameUploader(false)}
                            />
                        )}

                    </section>
                )}

                <div id="catalogo-juegos">
                    <GameCatalog key={actualizarCatalogo} />
                </div>

            </Panel>

        </main>

    );
}

export default Home;