const cover = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
  maximumFractionDigits: 0,
});
const rate = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
});
const date = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
});
export const amount = (value: string) => cover.format(Number(value));
export const premium = (value: string) => rate.format(Number(value));
export const savedDate = (value: string) => date.format(new Date(value));
