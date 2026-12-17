export const fields={
 diagnosis:{
  label:"Verdachtsdiagnose",
  options:[
   "Submuköser Abszess",
   "Paramandibulärer Abszess",
   "Perimandibulärer Abszess",
   "Submandibulärer Abszess",
   "Sublingualer Abszess",
   "Wangenlogenabszess",
   "Speicheldrüsenerkrankung",
   "Andere Erkrankung",
   "Ungeklärt"
  ]
 },
 focus:{
  label:"Vermuteter Fokus",
  options:[
   "34","35","36","37","38",
   "Anderer Zahn","Nicht odontogen","Ungeklärt"
  ]
 },
 medicalRisk:{
  label:"Relevante Vorerkrankung",
  options:[
   "Herz-Kreislauf-Erkrankung",
   "Stoffwechselerkrankung",
   "Immunsuppression",
   "Mehrere Erkrankungen",
   "Keine bekannt",
   "Ungeklärt"
  ]
 },
 medicationRisk:{
  label:"Medikationsbeurteilung",
  options:[
   "Antikoagulation dokumentiert",
   "Antikoagulation vermutet",
   "Sonstige relevante Medikation",
   "Keine relevante Medikation bekannt",
   "Medikation ungeklärt"
  ]
 },
 medicationAction:{
  label:"Umgang mit Medikationsrisiko",
  options:[
   "Individuelle Beurteilung dokumentiert",
   "Fachärztliche Rücksprache vorgesehen",
   "Weitere Informationen beschaffen",
   "Beurteilung an Weiterbehandler übergeben",
   "Keine weitere Maßnahme geplant"
  ]
 },
 setting:{
  label:"Versorgungsort",
  options:[
   "Eigene Praxis",
   "Fachchirurgische Praxis",
   "Klinische Ambulanz",
   "Stationäre Versorgung",
   "Interdisziplinäre Notfallversorgung",
   "Noch offen"
  ]
 },
 anesthesia:{
  label:"Anästhesieplanung",
  options:[
   "Lokalanästhesie",
   "Allgemeinanästhesie",
   "Anästhesiologische Mitbeurteilung",
   "Entscheidung durch Weiterbehandler",
   "Derzeit keine"
  ]
 },
 treatment:{
  label:"Behandlungsstrategie",
  options:[
   "Operative Versorgung",
   "Fachchirurgische Weiterbehandlung",
   "Weitere Abklärung",
   "Verlauf beobachten",
   "Keine Behandlung vorgesehen"
  ]
 },
 approach:{
  label:"Zugangsplanung",
  options:[
   "Intraoral","Extraoral","Kombiniert",
   "Durch Weiterbehandler","Nicht vorgesehen"
  ]
 },
 drainage:{
  label:"Wundversorgung",
  options:[
   "Drainage vorgesehen",
   "Keine Drainage vorgesehen",
   "Beurteilung durch Weiterbehandler"
  ]
 },
 medication:{
  label:"Medikamentöse Planung",
  options:[
   "Individuelle Verordnung vorgesehen",
   "Medikation zunächst überprüfen",
   "Weiterführende ärztliche Entscheidung",
   "Keine zusätzliche Medikation"
  ]
 },
 focusManagement:{
  label:"Fokussanierung",
  options:[
   "Aktueller Behandlungsabschnitt",
   "Separater Termin",
   "Weiterbehandler beauftragen",
   "Weiter abklären",
   "Keine Sanierung vorgesehen"
  ]
 },
 followUp:{
  label:"Nachsorgeplanung",
  options:[
   "Folgetag",
   "In zwei Tagen",
   "In einer Woche",
   "Klinische Verlaufskontrolle",
   "Externe Nachsorge",
   "Keine Kontrolle geplant"
  ]
 }
};

export const documentationKeys=[
 "diagnosis","focus","medicalRisk","medicationRisk"
];

export const therapyKeys=[
 "medicationAction","setting","anesthesia",
 "treatment","approach","drainage",
 "medication","focusManagement","followUp"
];
