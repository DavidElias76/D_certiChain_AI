import type { Jwt, JwtPayload } from "jsonwebtoken"
declare global {
    namespace Express {
        interface Request {
            user?: {
                id: string;
                role: string;
            };
        }
    }
}

export {};