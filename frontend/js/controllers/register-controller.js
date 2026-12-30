const RegisterController = {
    init: function () {
        Validation.attach("#register-form", Validation.RULES.register, function (data) {
            AuthService.register(data, function (response) {
                Auth.saveToken(response.token);
                Validation.reset("#register-form");
                window.location.hash = "#dashboard";
            });
        });
    }
};
