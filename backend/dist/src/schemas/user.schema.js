import { Type } from "@sinclair/typebox";
export const UserSchema = Type.Object({
    user_id: Type.Integer({ minimum: 1 }),
    is_admin: Type.Boolean(),
    name: Type.String({ minLength: 3, maxLength: 100 }),
    email: Type.String({ format: "email", maxLength: 100 }),
    password: Type.String({ minLength: 8, maxLength: 255 }),
    verified: Type.Boolean(),
}, {
    examples: [
        {
            user_id: 2,
            is_admin: false,
            name: "Jorge",
            email: "jman@gmail.com",
            password: "pepe1234",
            verified: false,
        },
    ],
});
//# sourceMappingURL=user.schema.js.map