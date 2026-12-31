const ItemImageService = Object.assign(EntityService("item-images"), {
    listByItem: (itemId, ok, fail) => RestClient.get("item-images/by-item/" + itemId, ok, fail)
});
