const service = require('../../services/notificationService');

const lister = async (req, res) => res.json(await service.mesNotifications(req.user._id));
const lue = async (req, res) => res.json(await service.marquerLue(req.params.id, req.user._id));

module.exports = { lister, lue };