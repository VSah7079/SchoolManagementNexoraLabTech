export const capitalize = (value: string) =>
    value.charAt(0).toUpperCase() + value.slice(1);

export const formatDate = (date: string) =>
    new Date(date).toLocaleDateString();

export const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
    }).format(amount);