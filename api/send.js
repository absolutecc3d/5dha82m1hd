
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
                error: "WEBHOOK_URL is not configured."
            });
        }

        const url = new URL(webhook);

        if (
            !["discord.com", "discordapp.com"].includes(url.hostname) ||
            !url.pathname.startsWith("/api/webhooks/")
        ) {
            return res.status(400).json({
                error: "Invalid Discord webhook URL."
            });
        }

        let body = req.body;

        if (typeof body === "string") {
            body = JSON.parse(body);
        }

        const message = body?.message;

        if (
            typeof message !== "string" ||
            !message.trim()
        ) {
            return res.status(400).json({
                error: "Message cannot be empty."
            });
        }

        if (message.trim().length > 2000) {
            return res.status(400).json({
                error: "Discord messages cannot exceed 2000 characters."
            });
        }

        url.searchParams.set("wait", "true");

        const discord = await fetch(url.toString(), {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                content: message.trim(),
                allowed_mentions: {
                    parse: []
                }
            })
        });

        const responseText = await discord.text();

        let discordData = {};

        try {
            discordData = responseText
                ? JSON.parse(responseText)
                : {};
        } catch {}

        if (!discord.ok) {
            console.error("Discord error:", discord.status, discordData);

            return res.status(502).json({
                error: discordData.message ||
                    `Discord returned error ${discord.status}.`
            });
        }

        return res.status(200).json({
            success: true
        });

    } catch (error) {
        console.error("Server error:", error);

        return res.status(500).json({
            error: error.message || "Internal server error."
        });
    }
};
