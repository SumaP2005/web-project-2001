/* Standard CRUD requests for one API collection. */
function EntityService(url) {
    return {
        list:   (ok, fail) => RestClient.get(url, ok, fail),
        get:    (id, ok, fail) => RestClient.get(url + "/" + id, ok, fail),
        create: (data, ok, fail) => RestClient.post(url, data, ok, fail),
        update: (id, data, ok, fail) => RestClient.put(url + "/" + id, data, ok, fail),
        remove: (id, ok, fail) => RestClient.delete(url + "/" + id, ok, fail)
    };
}
