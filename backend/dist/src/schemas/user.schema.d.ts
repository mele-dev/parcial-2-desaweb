import { Static } from "@sinclair/typebox";
export declare const UserSchema: import("@sinclair/typebox").TObject<{
    user_id: import("@sinclair/typebox").TInteger;
    is_admin: import("@sinclair/typebox").TBoolean;
    name: import("@sinclair/typebox").TString;
    email: import("@sinclair/typebox").TString;
    password: import("@sinclair/typebox").TString;
    verified: import("@sinclair/typebox").TBoolean;
}>;
export type User = Static<typeof UserSchema>;
//# sourceMappingURL=user.schema.d.ts.map