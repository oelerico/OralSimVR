export const patient001 = {
 id:"P001",
 title:"Fall 001 – Samstagabend",
 name:"Karl Krüger",
 age:72,
 validated:false,

 intro:
 "Herr Krüger ist 72 Jahre alt. Er hat eine Schwellung "+
 "am linken Unterkiefer. Seine Tochter wartet draußen.",

 background:{
  diagnosis:"Perimandibulärer Abszess links",
  focus:36,
  conditions:["Vorhofflimmern","Arterielle Hypertonie"],
  relevantMedication:"Apixaban",
  medicationPlanSource:"Tochter"
 },

 appearance:{
  id:"perim",
  age:72,
  opening:25,
  risk:"air",
  swell:[.065,-.085,.043,.036,.041,.039]
 },

 vitals:{
  hr:102,
  temp:38.4,
  spo2:97,
  rr:19,
  bp:"136/82"
 },

 conversation:{
  complaint:
   "Guten Abend. Mein Unterkiefer ist seit gestern so dick. "+
   "Ich dachte, das geht wieder weg.",

  onset:
   "Der Zahn hat schon vor einigen Tagen angefangen wehzutun.",

  progression:
   "Heute Morgen war die Schwellung noch kleiner.",

  pain:
   "Es zieht die ganze Zeit. Beim Kauen ist es besonders schlimm.",

  swallowing:
   "Schlucken kann ich noch. Es ist aber unangenehm.",

  breathing:
   "Im Moment bekomme ich Luft.",

  fever:
   "Heute Nachmittag habe ich ziemlich gefroren. "+
   "Gemessen habe ich aber nicht.",

  medical:
   "Mein Herz schlägt manchmal unregelmäßig. "+
   "Außerdem habe ich hohen Blutdruck.",

  medication:
   "Ich nehme mehrere Tabletten. Die Namen weiß ich nicht. "+
   "Meine Tochter kennt sich damit besser aus.",

  medicationDetails:
   "Eine Tablette ist, glaube ich, dafür, "+
   "dass mein Blut nicht so schnell gerinnt.",

  allergy:
   "Ich glaube nicht, dass ich Allergien habe. "+
   "Ganz sicher bin ich mir aber nicht.",

  previous:
   "Nein, damit war ich noch nicht beim Zahnarzt.",

  companion:
   "Meine Tochter hat mich hergefahren. Sie wartet draußen.",

  consent:
   "Ja, Sie dürfen meine Tochter nach dem Medikamentenplan fragen.",

  expectations:
   "Ich würde gerne nach Hause. Meine Frau braucht meine Hilfe.",

  mobility:
   "Meine Tochter müsste mich wieder abholen."
 },

 findings:{
  inspection:
   "Deutliche Asymmetrie der linken unteren Gesichtshälfte.",

  swelling:
   "Derbe druckempfindliche Schwellung im Bereich "+
   "des linken Unterkieferkörpers.",

  border:
   "Der linke Unterkieferrand ist im Bereich "+
   "der Schwellung nicht sicher durchtastbar.",

  neck:
   "Keine ausgeprägte sichtbare Schwellung der unteren Halsregion.",

  eyes:
   "Augenregion ohne auffällige Schwellung.",

  opening:
   "Maximale aktive Mundöffnung etwa 25 mm.",

  vestibule:
   "Vestibulum im linken Unterkiefer deutlich verstrichen.",

  floor:
   "Im Ausgangsbefund keine eindeutige Mundbodenanhebung.",

  tongue:
   "Zunge beweglich.",

  palate:
   "Keine umschriebene palatinale Vorwölbung.",

  dental:
   "Zahn 36 mit ausgedehnter kariöser Läsion. "+
   "Weitere restaurierte Seitenzähne.",

  percussion:
   "Zahn 36 deutlich perkussionsempfindlich.",

  sensitivity:
   "Zahn 36 reagiert nicht auf den simulierten Kältetest."
 },

 documents:{
  medicationPlan:{
   title:"Medikationsplan",
   source:"Von der Tochter vorgelegt",
   content:
    "Apixaban – Vorhofflimmern. "+
    "Bisoprolol – Herzfrequenzkontrolle. "+
    "Ramipril – Arterielle Hypertonie. "+
    "Atorvastatin – Fettstoffwechsel. "+
    "Pantoprazol – Magenschutz."
  },

  opg:{
   title:"OPG-Befund",
   source:"Radiologie",
   content:
    "Auffälliger periapikaler Befund an Zahn 36. "+
    "Die Ausdehnung im Weichgewebe ist hier nicht beurteilbar."
  },

  lab:{
   title:"Laborbericht",
   source:"Zentrallabor",
   content:
    "Leukozyten 14,8 G/l. CRP 86 mg/l. "+
    "Glukose 118 mg/dl. Kreatinin 1,1 mg/dl. "+
    "Simulierter Lehrbefund."
  },

  imaging:{
   title:"Weiterführende Bildgebung",
   source:"Radiologie",
   content:
    "Flüssigkeitsansammlung im Bereich des linken "+
    "Unterkieferkörpers. Kein eindeutiger Hinweis "+
    "auf eine weiter kaudale Ausdehnung im Ausgangsbefund."
  }
 }
};
