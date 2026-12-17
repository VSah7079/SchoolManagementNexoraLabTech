import { storage } from "../utils/storage";

class TokenService {
    getToken(): string | null {
        return storage.getToken();
    }

    setToken(token: string): void {
        storage.setToken(token);
    }

    removeToken(): void {
        storage.removeToken();
    }

    isAuthenticated(): boolean {
        return !!storage.getToken();
    }
}

export default new TokenService();