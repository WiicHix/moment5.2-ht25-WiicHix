/* Lösning till moment 5 - Fördjupning inom JavaScript, av Anna Norberg, 2025 */

"use strict";

/*  Delar till ej obligatorisk funktionalitet, som kan ge poäng för högre betyg
 *   Radera rader för funktioner du vill visa på webbsidan. */
document.getElementById("player").style.display = "none"; // Radera denna rad för att visa musikspelare
document.getElementById("shownumrows").style.display = "none"; // Radera denna rad för att visa antal träffar

/* Variabler för de olika elementen */
const mainNavListEl = document.getElementById("mainnavlist");
const infoEl = document.getElementById("info");
const mainHeaderEl = document.getElementById("mainheader");
const logoEl = document.getElementById("logo");

/* Händelsehanterare */
window.onload = init; // Vid laddad sida anropas funktioner

/* Funktioner */

//Initerande funktion
function init() {
  startPage(); //Anrop på funktionen startPage
  getChannels(); //Anrop på funktionen getChannels
  resetStartPage(); //Anrop på funktionen resetStartPage
}

//Funktion för information på förstasidan
function startPage() {
  //Skapar ett nytt element och textnod för rubriken
  let newHeadingEl = document.createElement("h3");
  let newHeadingText = document.createTextNode(
    "Välkommen till tablåer för Sveriges Radio"
  );

  //Skapar ett nytt element och textnod för info om sidan
  let newParagraphEl = document.createElement("p");
  let newParagraphText = document.createTextNode(
    "Denna webb-applikation använder Sveriges Radios öppna API för tablåer och program. Välj kanal till vänster för att visa tablå för denna kanal."
  );

  //Slår ihop delarna
  newHeadingEl.appendChild(newHeadingText);
  newParagraphEl.appendChild(newParagraphText);

  //Skriver ut till DOM
  infoEl.appendChild(newHeadingEl);
  infoEl.appendChild(newParagraphEl);
}

//Funktion för att hämta kanaler från SR API
function getChannels() {
  const url = `https://api.sr.se/api/v2/channels?format=json`;

  fetch(url) //Anropa funktionen i ett JSON-format
    .then((response) => response.json()) //Omvandla svaret till ett JS-objekt
    .then((data) => showChannels(data.channels)) //Anropa funktionen för att via kanalerna
    .catch((error) => console.log(`Följande fel uppstod; ${error}`)); //Felmeddelande
}

//Funktion för att visa kanalerna
function showChannels(channels) {
  mainNavListEl.innerHTML = ""; //Tömma listan

  //Loopa igenom kanalerna och skapar en lista med kanaler
  channels.forEach((channel) => {
    let itemListEl = document.createElement("li"); //Skapa ett nytt li-element för varje kanal
    let itemListText = document.createTextNode(channel.name); //Skapa ny textnod för att skriva ut kanalens namn
    itemListEl.appendChild(itemListText); //Lägger till kanalnamnet i listan

    itemListEl.setAttribute("title", channel.tagline); //Visa tagline vid hover över kanalen

    mainNavListEl.appendChild(itemListEl); //Lägger till listan till mainnavlist

    //Eventlyssnare för att hämta tablå vid klick på vald kanal
    itemListEl.addEventListener("click", function () {
      getTableau(channel.id);
    });

    //Eventlyssnare för att ändra färgen på mainheader beroende på vilken kanal som visas
    itemListEl.addEventListener("click", function () {
      mainHeaderEl.style.backgroundColor = `#${channel.color}`;
    });
  });
}

//Funktion för att hämta tablån
function getTableau(channelId) {
  const tableauUrl = `https://api.sr.se/api/v2/scheduledepisodes?channelid=${channelId}&format=json&size=100`;

  fetch(tableauUrl) //Anropa webbtjänsten
    .then((response) => response.json()) //Omvandla svaret till ett JS-objekt
    .then((data) => showTableau(data.schedule)) ///Anrop på funktionen visa tablån
    .catch((error) => console.log(`Följande fel uppstod; ${error}`)); //Felmeddelande
}

//Funktion för att skriva ut tablån
function showTableau(schedule) {
  infoEl.innerHTML = ""; //Tömmer info-element från tidigare innehåll

  //Hämtar aktuell datum och tid
  const currentTime = new Date().getTime();

  //Loopar igenom programmen
  schedule.forEach((program) => {
    //Kontrollera om sändningstiden har varit eller inte - enbart aktuella eller kommande program ska skrivas ut
    let programEndTime = new Date(
      parseInt(program.endtimeutc.substr(6))
    ).getTime();
    if (programEndTime > currentTime) {
      let articleEl = document.createElement("article");

      //Skapar rubrik element och textnod för: program-titel
      let programTitelEl = document.createElement("h3");
      let programTitelText = document.createTextNode(program.title);
      programTitelEl.appendChild(programTitelText);

      //Skapar element för underrubiker och en textnod för subtitle. Subtitle visas enbart om det finns en subtible
      let subtitleEl = document.createElement("h4");
      if (program.subtitle) {
        let subtitleText = document.createTextNode(program.subtitle);
        subtitleEl.appendChild(subtitleText);
      }

      //Skapar element för underrubriker och textnod för programtid; start- och sluttid
      let programTimeEl = document.createElement("h5");
      let programTimeText = document.createTextNode(
        convertDate(program.starttimeutc, program.endtimeutc)
      );
      programTimeEl.appendChild(programTimeText);

      //Skapar element och textnod för beskrivning av programmet
      let programDescriptionEl = document.createElement("p");
      let programDescriptionText = document.createTextNode(program.description);
      programDescriptionEl.appendChild(programDescriptionText);

      //Slår ihop elementen med varandra
      articleEl.appendChild(programTitelEl);
      articleEl.appendChild(subtitleEl);
      articleEl.appendChild(programTimeEl);
      articleEl.appendChild(programDescriptionEl);

      //Visar bild till programmet
      if (program.imageurl) {
        let programImgEl = document.createElement("img"); //Skapar nytt img-element
        programImgEl.src = program.imageurl; //Hämtar programbildens url
        programImgEl.style.maxWidth = "150px"; //Sätter maxbredd på bilden
        articleEl.appendChild(programImgEl); //Slår ihop bilden med programmets artikel-elementet
      }

      //Lägger till i DOM
      infoEl.appendChild(articleEl);
    }
  });
}

//Funktion för att ta emot och konvertera datum och tid
function convertDate(startTimeStr, endTimeStr) {
  //Konvertera programmets starttid från en sträng till ett Date-objekt
  let programStartTime = new Date(parseInt(startTimeStr.substr(6)));
  let programStartHours = programStartTime.getHours();
  let programStartMinutes = programStartTime.getMinutes();

  //Konvertera programmets sluttid
  let programEndTime = new Date(parseInt(endTimeStr.substr(6)));
  let programEndHours = programEndTime.getHours();
  let programEndMinutes = programEndTime.getMinutes();

  //Lägger till 0 före tal under 10
  if (programStartHours < 10) {
    programStartHours = `0${programStartHours}`;
  }
  if (programStartMinutes < 10) {
    programStartMinutes = `0${programStartMinutes}`;
  }
  if (programEndHours < 10) {
    programEndHours = `0${programEndHours}`;
  }
  if (programEndMinutes < 10) {
    programEndMinutes = `0${programEndMinutes}`;
  }

  //Konvertera tiden till hh:mm
  let formatedStartTime = `${programStartHours}:${programStartMinutes} `;
  let formatedEndTime = `${programEndHours}:${programEndMinutes} `;

  //Returnerar den konverterade tiden för programmet
  return `${formatedStartTime} - ${formatedEndTime}`;
}

//Funktion för att via klick på logo återställa sidan till startsidan
function resetStartPage() {
  logoEl.addEventListener("click", function () {
    mainHeaderEl.style.backgroundColor = ""; //Återställer färger i mainheader
    infoEl.innerHTML = ""; //Tömmer info-elementet
    startPage(); //Anropar startsidan igen
  });
}
