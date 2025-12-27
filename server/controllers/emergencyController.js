exports.getAlerts = async (req, res) => {
    res.status(200).json([]);
};

exports.triggerAlert = async (req, res) => {
    const { type, message } = req.body;
    // Logic to broadcast alert (e.g. WebSocket or Push Notification)
    console.log(`EMERGENCY ALERT: ${type} - ${message}`);
    res.status(200).json({ message: 'Alert broadcasted successfully' });
};
