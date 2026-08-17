import api from "@/services/apiClient";

export interface ExchangeRatesResponseData {
  rates?: Record<string, number>;
  ratesToBase?: Record<string, number>;
}

export interface ExchangeRatesResponse {
  success: boolean;
  data?: ExchangeRatesResponseData;
  message?: string;
}

export interface ExchangeConvertResponse {
  success: boolean;
  data?: {
    convertedAmount: number;
    fromCurrency: string;
    toCurrency: string;
    rate: number;
  };
  message?: string;
}

export async function fetchExchangeRates() {
  const response = await api.get<ExchangeRatesResponse>("/api/exchange-rates");
  const payload = response.data.data || {};

  if (payload.rates) {
    return payload.rates;
  }
  if (payload.ratesToBase) {
    return payload.ratesToBase;
  }
  return payload as Record<string, number>;
}

export async function convertCurrency(amount: number, fromCurrency: string, toCurrency: string) {
  const params = new URLSearchParams({
    amount: amount.toString(),
    fromCurrency,
    toCurrency,
  });
  const response = await api.get<ExchangeConvertResponse>(`/api/exchange/convert?${params.toString()}`);
  return response.data.data;
}
