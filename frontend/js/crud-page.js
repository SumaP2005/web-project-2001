/*
 * One reusable management page: table + add / edit / delete.
 * Each entity only describes its columns and form fields (see js/pages/).
 *
 *   view      section id in index.html       url       API collection
 *   key       primary key column             lookups() extra lists needed for names/selects
 *   columns   [[title, row => text]]         fields()  form fields
 *   filter()  which rows to show             canAdd(), canEdit(row), canDelete(row)
 */
function CrudPage(config) {
    let rows = [];
    let lookups = {};
    const can = (name, row) => (config[name] ? config[name](row) : true);

    function load() {
        const extra = config.lookups ? config.lookups() : {};
        const urls = [config.url, ...Object.values(extra)];

        Promise.all(urls.map(url => RestClient.get(url))).then(function (results) {
            lookups = Object.fromEntries(Object.keys(extra).map((name, i) => [name, results[i + 1]]));
            rows = config.filter ? config.filter(results[0], lookups) : results[0];
            render();
        }).catch(() => {});   // RestClient already showed the message
    }

    function render() {
        const selector = "#" + config.view + "-table";
        if ($.fn.dataTable.isDataTable(selector)) {
            $(selector).DataTable().destroy();
            $(selector).empty();
        }
        const columns = config.columns.map(([title, value]) => ({
            title: title, data: null,
            render: (d, type, row) => Utils.escape(value(row, lookups))
        }));
        columns.push({
            title: "", data: null, orderable: false, className: "text-end text-nowrap",
            render: (d, type, row) =>
                (can("canEdit", row) ? `<button class="btn btn-sm btn-outline-primary btn-edit" data-id="${row[config.key]}">Edit</button> ` : "") +
                (can("canDelete", row) ? `<button class="btn btn-sm btn-outline-danger btn-delete" data-id="${row[config.key]}">Delete</button>` : "")
        });
        $(selector).DataTable({ data: rows, columns: columns, order: [] });
    }

    function openForm(row) {
        const fields = config.fields(lookups, row);
        $("#crud-title").text((row ? "Edit " : "Add ") + config.label);
        $("#crud-error").addClass("d-none");
        $("#crud-fields").html(fields.map(function (f) {
            const id = "crud-" + f.name;
            if (f.type === "checkbox") {
                return `<div class="form-check mb-3"><input class="form-check-input" type="checkbox" id="${id}" name="${f.name}">
                        <label class="form-check-label" for="${id}">${f.label}</label></div>`;
            }
            let input = `<input class="form-control" id="${id}" name="${f.name}" type="${f.type || "text"}" step="any">`;
            if (f.type === "textarea") input = `<textarea class="form-control" id="${id}" name="${f.name}" rows="3"></textarea>`;
            if (f.type === "select") input = `<select class="form-select" id="${id}" name="${f.name}">${Utils.options(f.options)}</select>`;
            return `<div class="mb-3"><label class="form-label" for="${id}">${f.label}</label>${input}</div>`;
        }).join(""));

        if (row) {
            fields.filter(f => f.type !== "password").forEach(function (f) {
                const input = $("#crud-" + f.name);
                if (f.type === "checkbox") input.prop("checked", Number(row[f.name]) === 1);
                else input.val(row[f.name]);
            });
        }

        $("#crud-form").off("submit").on("submit", function (event) {
            event.preventDefault();
            const data = Utils.formData(this);
            const done = function () {
                Utils.modal("#crud-modal").hide();
                toastr.success("Saved.");
                load();
            };
            const failed = message => $("#crud-error").text(message).removeClass("d-none");

            if (row) RestClient.put(config.url + "/" + row[config.key], data, done, failed);
            else RestClient.post(config.url, data, done, failed);
        });
        Utils.modal("#crud-modal").show();
    }

    function remove(id) {
        Utils.confirm("Delete this " + config.label + "? Related records are deleted too.", function () {
            RestClient.delete(config.url + "/" + id, function () {
                toastr.success("Deleted.");
                load();
            });
        });
    }

    return {
        init: function () {
            const section = $("#" + config.view);
            section.html(`
                <div class="d-flex justify-content-between align-items-center mb-3">
                    <h1 class="h2">${config.title}</h1>
                    <button class="btn btn-primary btn-add">Add ${config.label}</button>
                </div>
                <div class="card"><div class="card-body table-responsive">
                    <table class="table table-hover w-100" id="${config.view}-table"></table>
                </div></div>`);

            section.find(".btn-add").toggle(can("canAdd")).on("click", () => openForm(null));

            // delegated events: the row buttons are created later. off() avoids double binding.
            const find = id => rows.find(row => Number(row[config.key]) === Number(id));
            section.off("click")
                .on("click", ".btn-edit", function () { openForm(find($(this).data("id"))); })
                .on("click", ".btn-delete", function () { remove($(this).data("id")); });
            load();
        }
    };
}