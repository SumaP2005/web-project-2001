const ItemController = {
    id: null, item: null, reviews: [],

    init: function () {
        ItemController.id = Number(localStorage.getItem("selected_item_id"));
        if (!ItemController.id) {
            window.location.hash = "#shop";
            return;
        }
        $("#item-name, #item-description, #item-price, #item-rating, #item-converted").text("");
        $("#item-photos, #item-reviews").empty();
        $("#item-buy").prop("disabled", true);
        ItemController.resetForm();
        ItemController.loadItem();
        ItemController.loadPhotos();
        ItemController.loadReviews();

        $("#item-buy").off("click").on("click", ItemController.buy);
        $("#item-convert").off("click").on("click", ItemController.convert);
        Validation.attach("#review-form", Validation.RULES.review, ItemController.saveReview);
        $("#item-reviews").off("click")
            .on("click", ".btn-edit", function () { ItemController.editReview($(this).data("id")); })
            .on("click", ".btn-delete", function () { ItemController.deleteReview($(this).data("id")); });
    },

    loadItem: function () {
        ItemService.get(ItemController.id, function (item) {
            ItemController.item = item;
            $("#item-name").text(item.name);
            $("#item-description").text(item.description);
            $("#item-price").text(item.price + " KM");
            const own = Number(item.seller_id) === Auth.getUser().id;
            const sold = item.status === "sold";
            $("#item-buy").prop("disabled", own || sold).text(sold ? "Sold" : own ? "Your item" : "Buy now");
        });
    },

    loadPhotos: function () {
        ItemImageService.listByItem(ItemController.id, function (photos) {
            $("#item-photos").html(photos.map((p, i) => `
                <div class="carousel-item ${i === 0 ? "active" : ""}">
                    <img class="item-product-image" src="${Utils.escape(p.image_url)}" alt="Item photo ${i + 1}">
                </div>`).join(""));
        });
    },

    loadReviews: function () {
        ReviewService.listByItem(ItemController.id, function (reviews) {
            ItemController.reviews = reviews;
            const average = reviews.reduce((sum, r) => sum + Number(r.rating), 0) / (reviews.length || 1);
            $("#item-rating").text(reviews.length ? `★ ${average.toFixed(1)} · ${reviews.length} review(s)` : "No reviews yet");

            const user = Auth.getUser();
            $("#item-reviews").html(reviews.map(function (r) {
                const mine = Number(r.user_id) === user.id || Auth.isAdmin();
                return `
                    <div class="border-bottom py-3">
                        <strong>${Utils.escape(r.author)}</strong> · ${"★".repeat(r.rating)}
                        <p class="mb-1">${Utils.escape(r.comment)}</p>
                        ${mine ? `<button class="btn btn-sm btn-link btn-edit" data-id="${r.review_id}">Edit</button>
                                  <button class="btn btn-sm btn-link text-danger btn-delete" data-id="${r.review_id}">Delete</button>` : ""}
                    </div>`;
            }).join(""));
        });
    },

    buy: function () {
        // for non-admins the backend ignores buyer_id and total_price and uses its own values
        OrderService.create({ item_id: ItemController.id, buyer_id: Auth.getUser().id, total_price: ItemController.item.price }, function () {
            toastr.success("Order placed.");
            ItemController.loadItem();
        });
    },

    convert: function () {
        const to = $("#item-currency").val();
        $("#item-converted").text("Loading...");
        ExchangeRateService.convert(ItemController.item.price, to,
            r => $("#item-converted").text(`${r.amount} ${r.from} = ${r.converted} ${r.to}`),
            message => $("#item-converted").text(message));
    },

    resetForm: function () {
        Validation.reset("#review-form");
        $("#review-id").val("");
    },

    editReview: function (id) {
        const review = ItemController.reviews.find(r => Number(r.review_id) === Number(id));
        $("#review-id").val(review.review_id);
        $("#review-rating").val(review.rating);
        $("#review-comment").val(review.comment).trigger("focus");
    },

    saveReview: function () {
        const id = $("#review-id").val();
        const data = { rating: $("#review-rating").val(), comment: $("#review-comment").val() };
        const done = function () {
            toastr.success("Review saved.");
            ItemController.resetForm();
            ItemController.loadReviews();
        };
        if (id) {
            ReviewService.update(id, data, done);
        } else {
            data.item_id = ItemController.id;
            data.user_id = Auth.getUser().id;
            ReviewService.create(data, done);
        }
    },

    deleteReview: function (id) {
        Utils.confirm("Delete this review?", function () {
            ReviewService.remove(id, function () {
                ItemController.resetForm();
                ItemController.loadReviews();
            });
        });
    }
};