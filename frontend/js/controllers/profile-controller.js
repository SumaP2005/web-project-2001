const ProfileController = {
    init: function () {
        Validation.reset("#profile-form");
        AuthService.getProfile(function (user) {
            $("#profile-first").val(user.first_name);
            $("#profile-last").val(user.last_name);
            $("#profile-email").val(user.email);
        });
        Validation.attach("#profile-form", Validation.RULES.profile, function (data) {
            AuthService.updateProfile(data, function () {
                $("#profile-password").val("");
                toastr.success("Profile saved. The top bar updates at your next login.");
            });
        });
    }
};
