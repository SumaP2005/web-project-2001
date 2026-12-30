const AuthService = {
    login:         (data, ok, fail) => RestClient.post("auth/login", data, ok, fail),
    register:      (data, ok, fail) => RestClient.post("auth/register", data, ok, fail),
    getProfile:    (ok, fail) => RestClient.get("auth/me", ok, fail),
    updateProfile: (data, ok, fail) => RestClient.put("auth/me", data, ok, fail)
};
