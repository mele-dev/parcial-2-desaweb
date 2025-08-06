import { UserRepository } from "../repositories/user.repository.js";
export declare const login: (userRepo: UserRepository, email: string, password: string) => Promise<{
    user_id: number;
    is_admin: boolean;
    name: string;
    email: string;
    password: string;
    verified: boolean;
}>;
//# sourceMappingURL=users-service.d.ts.map