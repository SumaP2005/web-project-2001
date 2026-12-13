const Utils = {
    /* Every value from the database goes through this before it becomes HTML (XSS). */
    escape: function (value) {
        return $("<div>").text(value ?? "").html().replace(/"/g, "&quot;");
    },

    formData: function (form) {
        const data = Object.fromEntries(new FormData(form).entries());
        $(form).find("input[type=checkbox][name]").each(function () { data[this.name] = this.checked; });
        return data;
    },

    /* [[value, text], ...] -> <option> list */
    options: function (pairs) {
        return pairs.map(([value, text]) => `<option value="${Utils.escape(value)}">${Utils.escape(text)}</option>`).join("");
    },

    /* id -> name lookup, e.g. Utils.nameOf(categories, "category_id", 2) */
    nameOf: function (rows, key, id, label = row => row.name) {
        const row = (rows || []).find(r => Number(r[key]) === Number(id));
        return row ? label(row) : "#" + id;
    },

    fullName: function (user) { return user.first_name + " " + user.last_name; },

    modal: function (selector) { return bootstrap.Modal.getOrCreateInstance(document.querySelector(selector)); },

    confirm: function (text, onYes) {
        $("#confirm-text").text(text);
        $("#confirm-yes").off("click").on("click", onYes);
        Utils.modal("#confirm-modal").show();
    }
};