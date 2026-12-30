/* Admin moderation. Users write and edit their own reviews on the item page. */
const ReviewsController = CrudController({
    view: "reviews", service: ReviewService, key: "review_id", title: "Reviews", label: "review",
    lookups: () => ({ items: ItemService, users: UserService }),
    columns: [
        ["Item", (r, l) => Utils.nameOf(l.items, "item_id", r.item_id)],
        ["Author", (r, l) => Utils.nameOf(l.users, "user_id", r.user_id, Utils.fullName)],
        ["Rating", r => r.rating],
        ["Comment", r => r.comment]
    ],
    fields: lookups => [
        { name: "item_id", label: "Item", type: "select", options: lookups.items.map(i => [i.item_id, i.name]) },
        { name: "user_id", label: "Author", type: "select", options: lookups.users.map(u => [u.user_id, Utils.fullName(u)]) },
        { name: "rating", label: "Rating (1-5)", type: "number" },
        { name: "comment", label: "Comment", type: "textarea" }
    ]
});