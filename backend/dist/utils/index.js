import createError from "@fastify/error";
export const juanesUnauthorizedError = createError("Juanes001", "%s", 401, Error);
export const juanesNotFoundError = createError("Juanes002", "%s", 404, Error);
export const juanesBadRequestError = createError("Juanes003", "%s", 400, Error);
export const juanesForbiddenError = createError("Juanes004", "%s", 403, Error);
export const juanesConflictError = createError("Juanes005", "%s", 409, Error);
export const juanesNotImplementedYetError = createError("Juanes006", "%s", 501, Error);
//# sourceMappingURL=index.js.map