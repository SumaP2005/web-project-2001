/* The ONLY place that calls $.ajax. Returns the promise, so calls can be combined. */
const RestClient = {
    request: function (method, url, data, onSuccess, onError) {
        return $.ajax({
            url: Constants.API_BASE_URL + url,
            type: method,
            contentType: "application/json",
            dataType: "json",
            data: data ? JSON.stringify(data) : undefined,
            beforeSend: function (xhr) {
                const token = Auth.getToken();
                if (token) xhr.setRequestHeader("Authorization", "Bearer " + token);
            },
            success: function (response) { if (onSuccess) onSuccess(response); },
            error: function (xhr) { RestClient.handleError(xhr, url, onError); }
        });
    },

    get: function (url, ok, fail) { return RestClient.request("GET", url, null, ok, fail); },
    post: function (url, data, ok, fail) { return RestClient.request("POST", url, data, ok, fail); },
    put: function (url, data, ok, fail) { return RestClient.request("PUT", url, data, ok, fail); },
    delete: function (url, ok, fail) { return RestClient.request("DELETE", url, null, ok, fail); },

    handleError: function (xhr, url, onError) {
        const message = (xhr.responseJSON && xhr.responseJSON.message)
            || (xhr.status === 0 ? "Cannot reach the server." : "Unexpected error (" + xhr.status + ").");

        // 401 = session is over (on the login form it means "wrong password")
        if (xhr.status === 401 && url !== "auth/login") {
            Auth.clear();
            toastr.warning("Please log in again.");
            window.location.hash = "#login";
            return;
        }
        if (xhr.status === 403) {
            toastr.error("You do not have permission to do this.");
            return;
        }
        if (onError) onError(message, xhr);
        else toastr.error(message);
    }
};