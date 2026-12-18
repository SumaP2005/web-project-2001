const RegisterPage = {
    init: function () {
        $("#register-form").off("submit").on("submit", function (event) {
            event.preventDefault();
            const form = this;
            const data = Utils.formData(form);
            if (data.password !== data.password_confirm) {
                toastr.error("Passwords do not match.");
                return;
            }
            RestClient.post("auth/register", data, function (response) {
                Auth.saveToken(response.token);
                form.reset();
                window.location.hash = "#dashboard";
            });
        });
    }
};