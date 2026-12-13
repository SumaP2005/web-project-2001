const ProfilePage = {
    init: function () {
        RestClient.get("auth/me", function (user) {
            $("#profile-first").val(user.first_name);
            $("#profile-last").val(user.last_name);
            $("#profile-email").val(user.email);
            $("#profile-password").val("");
        });
        $("#profile-form").off("submit").on("submit", function (event) {
            event.preventDefault();
            RestClient.put("auth/me", Utils.formData(this), function () {
                $("#profile-password").val("");
                toastr.success("Profile saved. The top bar updates at your next login.");
            });
        });
    }
};