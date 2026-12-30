const ReviewService = Object.assign(EntityService("reviews"), {
    listByItem: (itemId, ok, fail) => RestClient.get("reviews/by-item/" + itemId, ok, fail)
});
