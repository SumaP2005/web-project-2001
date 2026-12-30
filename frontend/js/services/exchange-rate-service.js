const ExchangeRateService = {
    convert: (amount, to, ok, fail) =>
        RestClient.get(`exchange-rates/convert?amount=${encodeURIComponent(amount)}&to=${encodeURIComponent(to)}`, ok, fail)
};
