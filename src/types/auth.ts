import type {
    Usuario
} from "./usuario";

export interface LoginCredentials {
    userName: string;
    pass: string;
}

export interface AuthResponse {
    message: string;
    token: string;
    usuario: Usuario;
}

export interface RegisterData {
    userName: string;
    pass: string;

    rol:
        | "jugador"
        | "juegoteka";

    nombre: string;
    apellido: string;

    mail: string;
    telefono: string;
    direccion: string;
}