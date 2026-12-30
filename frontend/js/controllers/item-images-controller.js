const ItemImagesController = CrudController({
    view: "item-images", service: ItemImageService, key: "image_id", title: "Item photos", label: "photo",
    lookups: () => ({ items: ItemService }),
    filter: function (images, lookups) {
        if (Auth.isAdmin()) return images;
        // sellers: only their own items (in the table and in the select)
        lookups.items = lookups.items.filter(i => Number(i.seller_id) === Auth.getUser().id);
        const mine = lookups.items.map(i => Number(i.item_id));
        return images.filter(image => mine.includes(Number(image.item_id)));
    },
    columns: [
        ["Item", (p, l) => Utils.nameOf(l.items, "item_id", p.item_id)],
        ["Image URL", p => p.image_url],
        ["Main photo", p => Number(p.is_primary) ? "yes" : "no"]
    ],
    fields: lookups => [
        { name: "item_id", label: "Item", type: "select", options: lookups.items.map(i => [i.item_id, i.name]) },
        { name: "image_url", label: "Image URL", type: "url" },
        { name: "is_primary", label: "Main photo", type: "checkbox" }
    ]
});