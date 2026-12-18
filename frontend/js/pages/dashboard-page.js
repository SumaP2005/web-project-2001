/* Personalised: the API decides which numbers this role gets. */
const DashboardPage = {
    init: function () {
        const user = Auth.getUser();
        $("#dashboard-title").text("Welcome, " + user.first_name);
        $("#dashboard-cards").empty();

        RestClient.get("dashboard", function (dashboard) {
            $("#dashboard-cards").html(Object.entries(dashboard.cards).map(([label, value]) => `
                <div class="col-xl-3 col-md-6">
                    <div class="card bg-dark text-white mb-4"><div class="card-body">
                        <div>${Utils.escape(label)}</div>
                        <div class="h2 mb-0">${Utils.escape(value)}</div>
                    </div></div>
                </div>`).join(""));
        });
    }
};