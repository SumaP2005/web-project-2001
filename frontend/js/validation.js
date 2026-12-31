/* Client-side validation (jQuery Validation). The rules mirror the backend services. */
$.validator.setDefaults({
    errorElement: "div",
    errorClass: "invalid-feedback",
    highlight: element => $(element).addClass("is-invalid"),
    unhighlight: element => $(element).removeClass("is-invalid"),
    errorPlacement: (error, element) => error.insertAfter(element)
});

$.validator.addMethod("strongPassword", function (value, element) {
    return this.optional(element) || (value.length >= 8 && value.length <= 72 && /[A-Za-z]/.test(value) &&
        /\d/.test(value));
}, "8 to 72 characters, including a letter and a number.");

$.validator.addMethod("noHtml", function (value, element) {
    return this.optional(element) || !/[<>]/.test(value);
}, "The characters < and > are not allowed.");

$.validator.addMethod("notBlank", function (value, element) {
    return this.optional(element) || value.trim() !== "";
}, "This field cannot contain only spaces.");

$.validator.addMethod("imageUrl", function (value, element) {
    return this.optional(element) || /^https?:\/\/\S+$/i.test(value);
}, "Enter a link that starts with http:// or https://");

const text = (max, required = true) => ({
    required: required,
    notBlank: true,
    maxlength: max,
    noHtml: true
});
const price = { required: true, number: true, range: [0.01, 100000] };

const Validation = {
    RULES: {
        login: {
            email: { required: true, email: true },
            password: { required: true }
        },
        register: {
            first_name: text(50),
            last_name: text(50),
            email: { required: true, email: true, maxlength: 100 },
            password: { required: true, strongPassword: true },
            password_confirm: { required: true, equalTo: "#register-password" }
        },
        profile: {
            first_name: text(50),
            last_name: text(50),
            email: { required: true, email: true, maxlength: 100 },
            password: { strongPassword: true }
        },
        review: {
            rating: { required: true, digits: true, range: [1, 5] },
            comment: text(1000, false)
        }
    },

    crudRules: function (view, row) {
        const forms = {
            categories: { name: text(50), description: text(1000, false) },
            items: {
                seller_id: { required: true },
                category_id: { required: true },
                name: text(100),
                price: price,
                description: text(2000),
                status: { required: true }
            },
            "item-images": {
                item_id: { required: true },
                image_url: { required: true, imageUrl: true, maxlength: 255 }
            },
            orders: {
                item_id: { required: true },
                buyer_id: { required: true },
                total_price: price
            },
            reviews: {
                item_id: { required: true },
                user_id: { required: true },
                rating: { required: true, digits: true, range: [1, 5] },
                comment: text(1000, false)
            },
            users: {
                first_name: text(50),
                last_name: text(50),
                email: { required: true, email: true, maxlength: 100 },
                password: { required: !row, strongPassword: true },
                role: { required: true }
            }
        };
        return forms[view];
    },

    attach: function (selector, rules, onValid) {
        const form = $(selector);
        const validator = form.data("validator");
        if (validator) validator.destroy();
        form.validate({
            rules: rules,
            submitHandler: function (element) {
                onValid(Utils.formData(element));
                return false;
            }
        });
    },

    reset: function (selector) {
        const form = $(selector);
        form[0].reset();
        const validator = form.data("validator");
        if (validator) validator.resetForm();
        form.find(".is-invalid").removeClass("is-invalid");
    }
};
