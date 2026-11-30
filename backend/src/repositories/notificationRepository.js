const Notification = require('../models/Notification');

const creer = (donnees) => Notification.create(donnees);

const listerParDestinataire = (destinataire) =>
  Notification.find({ destinataire })
    .sort({ dateEnvoi: -1 })
    .limit(100)
    .populate('annonce', 'titre');

const compterNonLues = (destinataire) =>
  Notification.countDocuments({ destinataire, lue: false });

const marquerLue = (id, destinataire) =>
  Notification.findOneAndUpdate({ _id: id, destinataire }, { lue: true }, { returnDocument: 'after' });

module.exports = { creer, listerParDestinataire, compterNonLues, marquerLue };