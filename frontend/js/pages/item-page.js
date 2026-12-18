const ItemPage = {
    id: null, item: null, reviews: [],

    init: function () {
        ItemPage.id = Number(localStorage.getItem("selected_item_id"));
        if (!ItemPage.id) {
            window.location.hash = "#shop";
            return;
        }
        $("#item-name, #item-description, #item-price, #item-rating, #item-converted").text("");
        $("#item-photos, #item-reviews").empty();
        $("#item-buy").prop("disabled", true);
        ItemPage.resetForm();
        ItemPage.loadItem();
        ItemPage.loadPhotos();
        ItemPage.loadReviews();

        $("#item-buy").off("click").on("click", ItemPage.buy);
        $("#item-convert").off("click").on("click", ItemPage.convert);
        $("#review-form").off("submit").on("submit", ItemPage.saveReview);
        $("#item-reviews").off("click")
            .on("click", ".btn-edit", function () { ItemPage.editReview($(this).data("id")); })
            .on("click", ".btn-delete", function () { ItemPage.deleteReview($(this).data("id")); });
    },

    loadItem: function () {
        RestClient.get("items/" + ItemPage.id, function (item) {
            ItemPage.item = item;
            $("#item-name").text(item.name);
            $("#item-description").text(item.description);
            $("#item-price").text(item.price + " KM");
            const own = Number(item.seller_id) === Auth.getUser().id;
            const sold = item.status === "sold";
            $("#item-buy").prop("disabled", own || sold).text(sold ? "Sold" : own ? "Your item" : "Buy now");
        });
    },

    loadPhotos: function () {
        RestClient.get("item-images/by-item/" + ItemPage.id, function (photos) {
            $("#item-photos").html(photos.map((p, i) => `
                <div class="carousel-item ${i === 0 ? "active" : ""}">
                    <img class="item-product-image" src="${Utils.escape(p.image_url)}" alt="Item photo ${i + 1}">
                </div>`).join(""));
        });
    },

    loadReviews: function () {
        RestClient.get("reviews/by-item/" + ItemPage.id, function (reviews) {
            ItemPage.reviews = reviews;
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
        RestClient.post("orders", { item_id: ItemPage.id, buyer_id: Auth.getUser().id, total_price: ItemPage.item.price }, function () {
            toastr.success("Order placed.");
            ItemPage.loadItem();
        });
    },

    convert: function () {
        const to = $("#item-currency").val();
        $("#item-converted").text("Loading...");
        RestClient.get(`exchange-rates/convert?amount=${ItemPage.item.price}&to=${to}`,
            r => $("#item-converted").text(`${r.amount} ${r.from} = ${r.converted} ${r.to}`),
            message => $("#item-converted").text(message));
    },

    resetForm: function () {
        $("#review-form")[0].reset();
        $("#review-id").val("");
    },

    editReview: function (id) {
        const review = ItemPage.reviews.find(r => Number(r.review_id) === Number(id));
        $("#review-id").val(review.review_id);
        $("#review-rating").val(review.rating);
        $("#review-comment").val(review.comment).trigger("focus");
    },

    saveReview: function (event) {
        event.preventDefault();
        const id = $("#review-id").val();
        const data = { rating: $("#review-rating").val(), comment: $("#review-comment").val() };
        const done = function () {
            toastr.success("Review saved.");
            ItemPage.resetForm();
            ItemPage.loadReviews();
        };
        if (id) {
            RestClient.put("reviews/" + id, data, done);
        } else {
            data.item_id = ItemPage.id;
            data.user_id = Auth.getUser().id;
            RestClient.post("reviews", data, done);
        }
    },

    deleteReview: function (id) {
        Utils.confirm("Delete this review?", function () {
            RestClient.delete("reviews/" + id, function () {
                ItemPage.resetForm();
                ItemPage.loadReviews();
            });
        });
    }
};