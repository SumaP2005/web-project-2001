$(function () {
    toastr.options = { positionClass: "toast-bottom-right" };

    const PUBLIC_VIEWS = ["login", "register"];
    const ROLE_VIEWS = {                        // views that are not for everybody
        "users": ["admin"],
        "reviews": ["admin"],
        "items": ["admin", "seller"],
        "item-images": ["admin", "seller"]
    };
    const PAGES = {
        "login": LoginController, "register": RegisterController, "dashboard": DashboardController, "profile": ProfileController,
        "shop": ShopController, "item": ItemController, "categories": CategoriesController, "items": ItemsController,
        "item-images": ItemImagesController, "orders": OrdersController, "reviews": ReviewsController, "users": UsersController
    };

    const app = $.spapp({ templateDir: "./views/", defaultView: "dashboard", pageNotFound: "404" });

    /* Login guard + role guard. */
    function canOpen(view) {
        if (PUBLIC_VIEWS.includes(view)) {
            if (Auth.getUser()) {
                window.location.hash = "#dashboard";
                return false;
            }
            return true;
        }
        if (!Auth.getUser()) {
            window.location.hash = "#login";
            return false;
        }
        if (ROLE_VIEWS[view] && !Auth.hasRole(...ROLE_VIEWS[view])) {
            toastr.error("You do not have permission to open this page.");
            window.location.hash = "#dashboard";
            return false;
        }
        return true;
    }

    Object.entries(PAGES).forEach(function ([view, page]) {
        app.route({ view: view, onReady: function () { if (canOpen(view)) page.init(); } });
    });

    /* Menu, top bar and role classes follow the current user. */
    function updateLayout() {
        const view = location.hash.slice(1) || "dashboard";
        const user = Auth.getUser();
        $("body")
            .toggleClass("auth-mode", PUBLIC_VIEWS.includes(view))
            .toggleClass("role-admin", user?.role === "admin")
            .toggleClass("role-seller", user?.role === "seller");
        $("#user-name").text(user ? user.first_name : "");
        $("#user-role").text(user ? user.email + " (" + user.role + ")" : "");
        $("#main-nav .nav-link").removeClass("active").filter('[href="#' + view + '"]').addClass("active");
        $(".modal.show").each(function () { bootstrap.Modal.getInstance(this)?.hide(); });
    }

    $("#logout-link").on("click", function (event) {
        event.preventDefault();
        Auth.logout();
    });

    window.addEventListener("hashchange", updateLayout);
    updateLayout();
    app.run();
});