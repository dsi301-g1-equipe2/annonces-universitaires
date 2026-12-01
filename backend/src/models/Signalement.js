const mongoose = require('mongoose');

const STATUTS = ['EN_ATTENTE', 'IGNORE', 'TRAITE'];

const signalementSchema = new mongoose.Schema({
  motif: { type: String,
   required: [true, 'Motif requis'], 
   trim: true, 
   minlength: [5, 'Le motif doit contenir au moins 5 caractères'], 
   maxlength: [500, 'Le motif ne doit pas dépasser 500 caractères'] },
  date: { type: Date, default: Date.now },
  statut: { type: String, enum: { values: STATUTS, message: 'Statut invalide' }, default: 'EN_ATTENTE' },
  auteur: { type: mongoose.Schema.Types.ObjectId, ref: 'Etudiant', required: [true, 'Auteur requis'] },
  traitePar: { type: mongoose.Schema.Types.ObjectId, ref: 'Agent' },
  annonce: { type: mongoose.Schema.Types.ObjectId, ref: 'Annonce' },
  commentaire: { type: mongoose.Schema.Types.ObjectId, ref: 'Commentaire' },
});

// Un signalement vise une annonce OU un commentaire, jamais les deux ni aucun
signalementSchema.pre('validate', function () {
  if (Boolean(this.annonce) === Boolean(this.commentaire)) {
    this.invalidate('annonce', 'Un signalement doit viser soit une annonce, soit un commentaire');
  }
});

signalementSchema.index(
  {auteur:1,annonce:1},
  {
    unique:true,
    partialFilterExpression:{
      annonce:{$type:'objectId'}
    }
  }
)

signalementSchema.index(
  {auteur:1,commentaire:1},
  {
    unique:true,
    partialFilterExpression:{
      commentaire:{$type:'objectId'}
    }
  }
)

signalementSchema.statics.STATUTS = STATUTS;

signalementSchema.methods.ignorer = function (agentId) {
  this.statut = 'IGNORE';
  this.traitePar = agentId;
  return this.save();
};

module.exports = mongoose.model('Signalement', signalementSchema);