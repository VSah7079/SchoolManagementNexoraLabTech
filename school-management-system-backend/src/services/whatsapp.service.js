import ApiError from "../utils/ApiError.js";

const getWhatsAppConfig = () => {
    const token = process.env.WHATSAPP_ACCESS_TOKEN;
    const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;

    if (!token || !phoneNumberId) {
        throw new ApiError(503, "WhatsApp Cloud API is not configured");
    }

    return { token, phoneNumberId };
};

export const sendWhatsAppText = async (to, body) => {
    if (!to || !body) {
        throw new ApiError(400, "WhatsApp recipient and message are required");
    }

    const { token, phoneNumberId } = getWhatsAppConfig();
    const response = await fetch(`https://graph.facebook.com/v20.0/${phoneNumberId}/messages`, {
        method: "POST",
        headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            messaging_product: "whatsapp",
            to,
            type: "text",
            text: { body }
        })
    });

    if (!response.ok) {
        const details = await response.text();
        throw new ApiError(502, `WhatsApp message could not be sent: ${details}`);
    }

    return response.json();
};
