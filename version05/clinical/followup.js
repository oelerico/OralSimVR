// Fiktive organisatorische Verlaufsszenen.
// Keine validierte Vorhersage von Heilung oder Komplikationen.

export function nextVisit(state){

 const days={
  "Folgetag":1,
  "In zwei Tagen":2,
  "In einer Woche":7,
  "Klinische Verlaufskontrolle":1
 };

 const booked=state.appointment;
 const day=days[booked]||2;

 const messages=[];

 if(!state.performed){
  messages.push(
   "Der Patient stellt sich mit weiterhin bestehenden "+
   "Beschwerden erneut vor."
  );
 }else{
  messages.push(
   "Herr Krüger erscheint zur erneuten Beurteilung. "+
   "Die bisherige Versorgung ist dokumentiert."
  );
 }

 if(!state.focusCompleted){
  messages.push(
   "Der Patient fragt, wie es mit dem betroffenen Zahn weitergeht."
  );
 }

 if(!booked){
  messages.push(
   "Es war kein verbindlicher Kontrolltermin hinterlegt. "+
   "Der Patient hat sich selbst wieder vorgestellt."
  );
 }

 return {
  days:day,
  message:messages.join(" ")
 };
}
