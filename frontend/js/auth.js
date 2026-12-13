/* Everything about the logged-in user. */
const Auth = {
    saveToken: function (token) { localStorage.setItem(Constants.TOKEN_KEY, token); },
    getToken: function () { return localStorage.getItem(Constants.TOKEN_KEY); },
    clear: function () { localStorage.removeItem(Constants.TOKEN_KEY); },

    /* The middle part of a JWT is Base64: we can READ it, only the backend can VERIFY it. */
    getUser: function () {
        const token = Auth.getToken();
        if (!token) return null;
        try {
            const base64 = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
            const bytes = Uint8Array.from(atob(base64), c => c.charCodeAt(0));
            const payload = JSON.parse(new TextDecoder().decode(bytes));   // safe for č, ć, ž
            if (payload.exp * 1000 < Date.now()) {
                Auth.clear();
                return null;
            }
            return payload.user;
        } catch (e) {
            Auth.clear();
            return null;
        }
    },

    hasRole: function (...roles) {
        const user = Auth.getUser();
        return user !== null && roles.includes(user.role);
    },
    isAdmin: function () { return Auth.hasRole("admin"); },

    logout: function () {
        Auth.clear();
        window.location.hash = "#login";
    }
};