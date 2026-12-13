const LoginPage = {
    init: function () {
        $("#login-form").off("submit").on("submit", function (event) {
            event.preventDefault();          // no page reload
            const form = this;
            RestClient.post("auth/login", Utils.formData(form), function (response) {
                Auth.saveToken(response.token);
                form.reset();
                window.location.hash = "#dashboard";
            });
        });
    }
};