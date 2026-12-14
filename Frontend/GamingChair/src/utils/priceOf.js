// price of a product (sale price if it has one) + the color/variant adjustment
export const priceOf = (p, v) => Number(p.sale_price ?? p.base_price) + Number(v?.price_adjustment ?? 0)
