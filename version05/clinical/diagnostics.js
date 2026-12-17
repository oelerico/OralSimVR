export const tasks={
 medicationPlan:{
  label:"Medikamentenplan organisieren",
  time:5,
  category:"Assistenz",
  document:"medicationPlan"
 },
 transport:{
  label:"Transport organisieren",
  time:15,
  category:"Assistenz",
  reply:"Der angeforderte Transport ist organisiert."
 },
 opg:{
  label:"Orthopantomogramm anfordern",
  time:12,
  category:"Diagnostik",
  document:"opg"
 },
 lab:{
  label:"Labor anfordern",
  time:35,
  category:"Diagnostik",
  clinic:true,
  document:"lab"
 },
 imaging:{
  label:"Weiterführende Bildgebung",
  time:30,
  category:"Diagnostik",
  clinic:true,
  document:"imaging"
 },
 gp:{
  label:"Hausarzt kontaktieren",
  time:5,
  category:"Telefon",
  reply:"Die Hausarztpraxis ist am Samstagabend nicht erreichbar."
 },
 dentist:{
  label:"Hauszahnarzt kontaktieren",
  time:5,
  category:"Telefon",
  reply:"Der Hauszahnarzt ist derzeit nicht erreichbar."
 },
 senior:{
  label:"Fachärztliche Rücksprache",
  time:10,
  category:"Telefon",
  reply:"Der Kollege bittet um eine strukturierte Fallvorstellung."
 },
 anesthesia:{
  label:"Anästhesiologische Rücksprache",
  time:15,
  category:"Telefon",
  clinic:true,
  reply:"Die Anästhesiologie bittet um aktuelle Befunde und Medikation."
 },
 clinic:{
  label:"MKG-Ambulanz kontaktieren",
  time:5,
  category:"Telefon",
  reply:"Die Ambulanz bittet um Übermittlung der bisherigen Befunde."
 }
};
