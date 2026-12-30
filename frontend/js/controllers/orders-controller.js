const OrdersController = CrudController({
    view: "orders", service: OrderService, key: "order_id", title: "Orders", label: "order",
    // the API returns all orders to an admin, only your own otherwise
    lookups: () => Auth.isAdmin() ? { items: ItemService, users: UserService } : { items: ItemService },
    columns: [
        ["Order", o => o.order_id],
        ["Item", (o, l) => Utils.nameOf(l.items, "item_id", o.item_id)],
        ["Buyer", (o, l) => l.users ? Utils.nameOf(l.users, "user_id", o.buyer_id, Utils.fullName) : "me"],
        ["Total (KM)", o => o.total_price],
        ["Date", o => o.order_date]
    ],
    fields: function (lookups, order) {
        const fields = [
            { name: "buyer_id", label: "Buyer", type: "select", options: lookups.users.map(u => [u.user_id, Utils.fullName(u)]) },
            { name: "total_price", label: "Total (KM)", type: "number" }
        ];
        if (!order) {   // the item is chosen only when the order is created
            const free = lookups.items.filter(i => i.status === "available");
            fields.unshift({ name: "item_id", label: "Item", type: "select", options: free.map(i => [i.item_id, i.name]) });
        }
        return fields;
    },
    canAdd: () => Auth.isAdmin(),
    canEdit: () => Auth.isAdmin(),
    canDelete: () => Auth.isAdmin()
});