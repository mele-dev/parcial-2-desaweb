import { juanesNotFoundError } from "../../utils/index.js";
import { UserRepository } from "../repositories/user.repository.js";

export const login = async (userRepo : UserRepository, email: string, password: string) => {
  const user = await userRepo.findByEmailAndPassword(email, password);
  if (!user) throw new juanesNotFoundError("Usuario no encontrado.");
  return user;
};
