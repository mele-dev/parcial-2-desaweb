import { User } from "../schemas/user.schema.js";
import { CrudRepository } from "./crud.repository.js";
export declare class UserRepository extends CrudRepository<User> {
    createForGoogle(name: string, email: string, verified: boolean): Promise<User>;
    findByEmail(email: string): Promise<User | null>;
    verifyAccount(email: string): Promise<any>;
    resetPassword(email: string, newPassword: string): Promise<any>;
    findByEmailAndPassword(email: string, password: string): Promise<User | null>;
    changePassword(id: number, current: string, newPassword: string): Promise<boolean>;
    partialUpdate(id: number, name: string | null, email: string | null): Promise<User>;
    getAll(): Promise<User[]>;
    getById(id: number): Promise<User | null>;
    create(body: User): Promise<User>;
    update(body: User): Promise<User | null>;
    erase(id: number): Promise<boolean>;
}
//# sourceMappingURL=user.repository.d.ts.map