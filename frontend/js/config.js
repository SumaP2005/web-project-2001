const Constants = {
    // .../web_project/frontend/index.html  ->  .../web_project/backend/
    API_BASE_URL: window.location.origin + window.location.pathname.replace(/frontend\/.*$/, "backend/"),
    TOKEN_KEY: "thrift_token"
};