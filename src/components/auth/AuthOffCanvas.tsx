import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import { useAuth } from "../../hooks/useAuth";

import { register } from "../../services/authService";
import {
    updateUsuario,
    cambiarPassword
} from "../../services/usuarioService";
import { subirImagen } from "../../services/cloudinaryService";

import type { RegisterData } from "../../types/auth";
import type { UpdateUsuarioData } from "../../types/usuario";
import type { CambiarPasswordData } from "../auth/ChangePasswordForm";

import AuthHeader from "./AuthHeader";
import AuthFooter from "./AuthFooter";
import LoginForm from "./LoginForm";
import RegisterForm from "./RegisterForm";

import PlayerCard from "../Perfil/PlayerCard";
import EditProfileForm from "../Perfil/EditProfileForm";
import ChangePasswordForm from "../auth/ChangePasswordForm";

import Button from "../ui/Button";

interface AuthOffcanvasProps {
    isOpen: boolean;
    isLoading?: boolean;
    error?: string | null;

    onClose: () => void;

    onLogin: (credentials: {
        userName: string;
        pass: string;
    }) => Promise<void>;

}

export default function AuthOffcanvas({
    isOpen,
    isLoading = false,
    error = null,
    onClose,
    onLogin,
}: AuthOffcanvasProps) {

    const {
        usuario,
        token,
        isAuthenticated,
        login,
        actualizarUsuario,
        logout
    } = useAuth();

    const registroPendiente = useRef(false);
    const navigate = useNavigate();
    // Redirige según el rol cuando el usuario acaba de iniciar sesión.
    // Una sesión restaurada al recargar la página no dispara este efecto.
    const estabaAutenticado = useRef(isAuthenticated);
    const [view, setView] = useState<"login" | "register">("login");
    const [registerLoading, setRegisterLoading] = useState(false);
    const [registerError, setRegisterError] = useState<string | null>(null);
    const [editingProfile, setEditingProfile] = useState(false);
    const [profileLoading, setProfileLoading] = useState(false);
    const [profileError, setProfileError] = useState<string | null>(null);
    const [changingPassword, setChangingPassword] = useState(false);
    const [passwordLoading, setPasswordLoading] = useState(false);
    const [passwordError, setPasswordError] = useState<string | null>(null);

    useEffect(() => {
        if (isAuthenticated && !estabaAutenticado.current && isOpen) {

            if (registroPendiente.current) {

                // Si viene de un registro, mostramos la edición del perfil.
                // No cerramos el panel ni navegamos todavía.
                setEditingProfile(true);

            } else {

                // Inicio de sesión habitual.
                onClose();

                if (usuario?.rol === "administrador") {
                    navigate("/admin");
                } else {
                    navigate("/estudio");
                }
            }
        }

        estabaAutenticado.current = isAuthenticated;

    }, [isAuthenticated, isOpen, onClose, navigate, usuario]);

    async function handleRegister(data: RegisterData) {
        setRegisterLoading(true);
        setRegisterError(null);

        try {
            await register(data);

            // La cuenta ya fue creada.
            // Indicamos que el próximo inicio de sesión corresponde a un registro.
            registroPendiente.current = true;

            // Iniciamos sesión automáticamente con las credenciales registradas.
            await login({
                userName: data.userName,
                pass: data.pass
            });

        } catch (error) {
            registroPendiente.current = false;
            console.error("Error al registrar o iniciar sesión:", error);
            setRegisterError(
                error instanceof Error
                    ? error.message
                    : "No se pudo crear la cuenta."
            );
        } finally {
            setRegisterLoading(false);
        }
    }
    async function handleUpdateProfile(
        data: UpdateUsuarioData,
        foto: File | null
    ) {
        if (!token) return;

        setProfileLoading(true);
        setProfileError(null);

        try {
            let datosActualizados = data;

            // Si se seleccionó una nueva foto, primero la subimos a Cloudinary.
            if (foto) {
                const imagen = await subirImagen(
                    foto,
                    "perfil",
                    token
                );

                datosActualizados = {
                    ...data,
                    foto: imagen.secure_url
                };
            } else if (usuario?.foto) {
                // Si no se seleccionó otra foto, conservamos la actual.
                datosActualizados = {
                    ...data,
                    foto: usuario.foto
                };
            }

            const usuarioActualizado =
                await updateUsuario(datosActualizados, token);
            actualizarUsuario(usuarioActualizado);
            setEditingProfile(false);

            if (registroPendiente.current) {
                registroPendiente.current = false;
                onClose();
                navigate("/estudio", {
                    state: { primerIngreso: true }
                });
            }
        } catch (error) {
            console.error("Error al actualizar perfil:", error);
            setProfileError(
                error instanceof Error
                    ? error.message
                    : "No se pudo actualizar el perfil."
            );
        } finally {
            setProfileLoading(false);
        }
    }

    async function handleChangePassword(
        data: CambiarPasswordData
    ) {
        if (!token) {
            return;
        }

        setPasswordLoading(true);
        setPasswordError(null);

        try {
            await cambiarPassword(data, token);
            setChangingPassword(false);
            alert("Contraseña actualizada correctamente.");

        } catch (error) {
            console.error(
                "Error al cambiar contraseña:",
                error
            );
            setPasswordError(
                error instanceof Error
                    ? error.message
                    : "No se pudo cambiar la contraseña."
            );
        } finally {
            setPasswordLoading(false);
        }
    }
    return (
        <>
            <div
                onClick={onClose}
                className={`
                    fixed inset-0 z-40
                    bg-stone-900/60
                    backdrop-blur-[1px]
                    transition-opacity duration-300
                    ${isOpen
                        ? "opacity-100 pointer-events-auto"
                        : "opacity-0 pointer-events-none"
                    }
                `}
            />
            <aside
                className={`
                    fixed
                    top-0
                    right-0
                    z-50
                    h-full
                    w-[90%]
                    max-w-md
                    flex
                    flex-col
                    bg-amber-50
                    border-l-2
                    border-amber-900/30
                    shadow-2xl
                    transform
                    transition-transform
                    duration-300
                    ${isOpen
                        ? "translate-x-0"
                        : "translate-x-full"
                    }
                `}
            >
                {isAuthenticated && usuario ? (

                    <div className="
                                  flex
                                  flex-1
                                  flex-col
                                  items-center
                                  gap-6
                                  p-6
                                  overflow-y-auto
                                 ">
                        {editingProfile ? (
                            <div className="w-full">
                                <h2 className="
                                        mb-6
                                        font-title
                                        text-2xl
                                        text-amber-900
                                    ">
                                    Editar perfil
                                </h2>

                                <EditProfileForm
                                    usuario={usuario}
                                    onSave={handleUpdateProfile}
                                    onCancel={() => {
                                        setProfileError(null);
                                        setEditingProfile(false);

                                        if (registroPendiente.current) {
                                            registroPendiente.current = false;
                                            onClose();
                                            navigate("/estudio", {
                                                state: { primerIngreso: true }
                                            });
                                        }
                                    }}
                                    loading={profileLoading}
                                    error={profileError}
                                />
                            </div>
                        ) : changingPassword ? (
                            <div className="w-full">
                                <h2 className="mb-6 font-title text-2xl text-amber-900">
                                    Cambiar contraseña
                                </h2>

                                <ChangePasswordForm
                                    onSave={handleChangePassword}
                                    onCancel={() => {
                                        setPasswordError(null);
                                        setChangingPassword(false);
                                    }}
                                    loading={passwordLoading}
                                    error={passwordError}
                                />
                            </div>
                        ) : (
                            <>
                                <PlayerCard
                                    usuario={usuario}
                                />
                                <Button
                                    onClick={() => {
                                        setProfileError(null);
                                        setEditingProfile(true);
                                    }}
                                >
                                    Editar perfil
                                </Button>

                                <Button
                                    onClick={() => {
                                        setPasswordError(null);
                                        setChangingPassword(true);
                                    }}
                                >
                                    Cambiar contraseña
                                </Button>

                                {/*ADMIN */}
                                {usuario.rol === "administrador" && (
                                    <Button
                                        onClick={() => {
                                            onClose();
                                            navigate("/admin");
                                        }}
                                    >
                                        Panel de administración
                                    </Button>
                                )}

                                <Button
                                    onClick={() => {
                                        logout();
                                        onClose();
                                        navigate("/");
                                    }}
                                >
                                    Cerrar sesión
                                </Button>
                            </>
                        )}
                    </div>
                ) : (
                    <>
                        <AuthHeader
                            onClose={() => {
                                setView("login");
                                onClose();
                            }}
                        />
                        {view === "login" ? (
                            <>
                                <LoginForm
                                    isLoading={isLoading}
                                    error={error}
                                    onLogin={onLogin}
                                />
                                <AuthFooter
                                    onRegister={() => {
                                        setRegisterError(null);
                                        setView("register");
                                    }}
                                />
                            </>
                        ) : (
                            <RegisterForm
                                isLoading={registerLoading}
                                error={registerError}
                                onRegister={handleRegister}
                            />
                        )}
                    </>
                )}
            </aside>
        </>
    );
}