import { juanesNotFoundError } from "../../utils/index.js";
export const login = async (userRepo, email, password) => {
    const user = await userRepo.findByEmailAndPassword(email, password);
    if (!user)
        throw new juanesNotFoundError("Usuario no encontrado.");
    return user;
};
//# sourceMappingURL=users-service.js.map