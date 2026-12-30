const ShopController = {
    items: [], images: [], category: "all",

    init: function () {
        Promise.all([ItemService, CategoryService, ItemImageService].map(service => service.list()))
            .then(function ([items, categories, images]) {
                ShopController.items = items;
                ShopController.images = images;
                ShopController.category = "all";

                const buttons = [{ category_id: "all", name: "All" }, ...categories];
                $("#shop-categories").html(buttons.map(c =>
                    `<button type="button" class="btn btn-outline-dark" data-category="${c.category_id}">${Utils.escape(c.name)}</button>`).join(""));
                $('#shop-categories [data-category="all"]').addClass("active");
                ShopController.render();
            }).catch(() => {});

        $("#shop-categories").off("click").on("click", "button", function () {
            $(this).addClass("active").siblings().removeClass("active");
            ShopController.category = String($(this).data("category"));
            ShopController.render();
        });
        $("#shop-search").off("input").on("input", ShopController.render);
        $("#shop-items").off("click").on("click", ".btn-details", function () {
            localStorage.setItem("selected_item_id", $(this).data("id"));
            window.location.hash = "#item";
        });
    },

    render: function () {
        const search = $("#shop-search").val().toLowerCase();
        const items = ShopController.items.filter(item =>
            (ShopController.category === "all" || String(item.category_id) === ShopController.category) &&
            item.name.toLowerCase().includes(search));

        $("#shop-items").html(items.map(function (item) {
            const photos = ShopController.images.filter(p => Number(p.item_id) === Number(item.item_id));
            const photo = photos.find(p => Number(p.is_primary)) || photos[0];
            return `
                <div class="col"><div class="card h-100 shop-product-card">
                    ${photo ? `<img class="card-img-top" src="${Utils.escape(photo.image_url)}" alt="${Utils.escape(item.name)}">` : ""}
                    <div class="card-body text-center">
                        <h5 class="fw-bolder">${Utils.escape(item.name)}</h5>
                        <p>${Utils.escape(item.price)} KM ${item.status === "sold" ? '<span class="badge bg-secondary">sold</span>' : ""}</p>
                        <button class="btn btn-outline-dark btn-details" data-id="${item.item_id}">View item</button>
                    </div>
                </div></div>`;
        }).join("") || '<p class="text-muted">No items found.</p>');
    }
};