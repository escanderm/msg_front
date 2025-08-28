declare module '#auth-utils' {
    interface User {
        id: string;
        username: string;
    }

    interface UserSession {
        loggedInAt: Date;
    }

    interface SecureSessionData {
        apiToken: string;
    }
}

export { }
