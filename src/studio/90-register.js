// ---- Registration ---------------------------------------------------------------------------
// The card's loader (rocLoadStudio) looks for RoomOverlayCard._rocStudio after the import. If
// this file is evaluated before the card (e.g. added as its own dashboard resource), it waits.
function rocStudioRegister(){
  const C=customElements.get('room-overlay-card');
  if(!C||!C._rocInternals){console.warn('[room-overlay-card] studio: room-overlay-card.js is too old or not loaded — the studio needs v'+ROC_STUDIO_VERSION);return;}
  C._rocStudio={version:ROC_STUDIO_VERSION,open:function(opts){return RocStudio.open(opts);},Studio:RocStudio,schema:RocSchema,
    wizBuild:rsWizBuild,wizAreas:rsWizAreas,wizUpload:rsUploadImage,pics:{fit:rsPicFit,keep:rsPicKeep,name:rsPicName,swap:rsPicSwap,webpUrl:rsPicWebpUrl,prepare:rsPicPrepare,images:rsCcImages}, // the wizard's pure parts, for the test tiers
    strings:ROC_STUDIO_STR, // 7.7.0: the test tiers check every English string has a Czech one
    fpImport:rsFpImport,fpEntities:rsFpEntities,fpAutoLink:rsFpAutoLink,fpSensors:rsFpSensors,fpOpeningGuess:rsFpOpeningGuess,fpMergeDoors:rsFpMergeDoors,
    fpVacuumFit:rsFpVacuumFit,fpSnapshotBg:rsFpSnapshotBg,fpAnchorFit:rsFpAnchorFit}; // v6.47.0 floor plan import (+ v6.49.0 openings)
}
if(customElements.get('room-overlay-card'))rocStudioRegister();
else customElements.whenDefined('room-overlay-card').then(rocStudioRegister);
})();
