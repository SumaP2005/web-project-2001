const UsersController = CrudController({
    view: "users", service: UserService, key: "user_id", title: "Users", label: "user",
    columns: [
        ["Name", u => Utils.fullName(u)],
        ["Email", u => u.email],
        ["Role", u => u.role]
    ],
    fields: () => [
        { name: "first_name", label: "First name" },
        { name: "last_name", label: "Last name" },
        { name: "email", label: "Email", type: "email" },
        { name: "password", label: "Password (leave empty to keep it)", type: "password" },
        { name: "role", label: "Role", type: "select", options: [["user", "user"], ["seller", "seller"], ["admin", "admin"]] }
    ],
    canDelete: user => Number(user.user_id) !== Auth.getUser().id
});