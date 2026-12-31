const ItemsController = CrudController({
    view: "items", service: ItemService, key: "item_id", title: "Manage items", label: "item",
    lookups: () => Auth.isAdmin() ? { categories: CategoryService, users: UserService } : { categories: CategoryService },
    // sellers manage only their own listings
    filter: items => Auth.isAdmin() ? items : items.filter(i => Number(i.seller_id) === Auth.getUser().id),
    columns: [
        ["Name", i => i.name],
        ["Category", (i, l) => Utils.nameOf(l.categories, "category_id", i.category_id)],
        ["Price (KM)", i => i.price],
        ["Status", i => i.status]
    ],
    fields: function (lookups) {
        const fields = [
            { name: "name", label: "Name" },
            { name: "category_id", label: "Category", type: "select", options: lookups.categories.map(c => [c.category_id, c.name]) },
            { name: "price", label: "Price (KM)", type: "number" },
            { name: "description", label: "Description", type: "textarea" },
            { name: "status", label: "Status", type: "select", options: [["available", "available"], ["sold", "sold"]] }
        ];
        if (Auth.isAdmin()) {
            const sellers = lookups.users.filter(u => u.role !== "user");
            fields.unshift({ name: "seller_id", label: "Seller", type: "select", options: sellers.map(u => [u.user_id, Utils.fullName(u)]) });
        }
        return fields;
    },
    canDelete: item => Auth.isAdmin() || item.status !== "sold"
});