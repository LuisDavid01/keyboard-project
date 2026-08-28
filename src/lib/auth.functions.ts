import { createServerFn } from "@tanstack/react-start";
import { getRequestHeaders } from "@tanstack/react-start/server";
import { auth } from "@/lib/auth";

export const getSession = createServerFn({ method: "GET" }).handler(async () => {
    const headers = getRequestHeaders();
    const session = await auth.api.getSession({ headers });

    return session;
});

export const ensureSession = createServerFn({ method: "GET" }).handler(async () => {
    const headers = getRequestHeaders();
    const session = await auth.api.getSession({ headers });

    if (!session) {
        throw new Error("Unauthorized");
    }

    return session;
});

export const ensureRole = createServerFn({ method: "GET" })
.validator((data: { checkrole: string }) => data)
.handler(async ({data}) => {
    const headers = getRequestHeaders();
    const session = await auth.api.getSession({ headers });

    if (!session) {
        throw new Error("Unauthorized");
    }

    if (!session.user.role) {
        throw new Error("Unauthorized");
    }
    if (session.user.role !== data.checkrole){
        throw new Error("Unauthorized");
    }

    return session;
});

// alias compat — corregir typo histórico
export const ensuereRole = ensureRole;
