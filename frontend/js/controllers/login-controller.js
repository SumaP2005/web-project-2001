const LoginController = {
    init: function () {
        Validation.attach("#login-form", Validation.RULES.login, function (data) {
            AuthService.login(data, function (response) {
                Auth.saveToken(response.token);
                Validation.reset("#login-form");
                window.location.hash = "#dashboard";
            });
        });
    }
};
