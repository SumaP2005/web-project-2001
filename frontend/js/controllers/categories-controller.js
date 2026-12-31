const CategoriesController = CrudController({
    view: "categories", service: CategoryService, key: "category_id", title: "Categories", label: "category",
    columns: [
        ["Name", c => c.name],
        ["Description", c => c.description],
        ["Items", c => c.item_count]
    ],
    fields: () => [
        { name: "name", label: "Name" },
        { name: "description", label: "Description", type: "textarea" }
    ],
    // regular users and sellers: view only
    canAdd: () => Auth.isAdmin(),
    canEdit: () => Auth.isAdmin(),
    canDelete: () => Auth.isAdmin()
});