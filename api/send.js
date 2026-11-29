
module.exports = async (req, res) => {
    if (req.method !== "POST") {
        return res.status(405).json({
            error: "Method not allowed."
        });
    }

    try {
        const webhook = process.env.WEBHOOK_URL;

        if (!webhook) {
            return res.status(500).json({
                error: "Webhook is not configured."
            });
        }

        const message = req.body?.message;

        if (
            typeof message !== "string" ||
            !message.trim() ||
            message.length > 10000
        ) {
            return res.status(400).json({
                error: "Invalid message."
            });
        }

        const response = await fetch(webhook, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                message: message.trim()
            })
        });

        if (!response.ok) {
            return res.status(502).json({
                error: "Webhook failed to receive the message."
            });
        }

        return res.status(200).json({
            success: true
        });

    } catch (error) {
        return res.status(500).json({
            error: "Failed to send message."
        });
    }
};
