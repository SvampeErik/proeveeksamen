// 1. VARIABLE OG DATA //

// ARRAY TIL TRANSAKTIONER
// Henter brugerens gemte indtægter og udgifter fra browseren

//oversigt kode //

let transaktioner = JSON.parse(localStorage.getItem("transaktioner")) || [];

// VARIABLE TIL BUDGETTET
let indtaegter = 0;
let udgifter = 0;
let raadighed = 0;

// VARIABLE TIL OPSPARING
// Henter gemte beløb fra browseren
let opsparet = Number(localStorage.getItem("opsparet")) || 0;
let opsparingsmaal = Number(localStorage.getItem("opsparingsmaal")) || 0;

// 2. DOM: FINDER HTML-ELEMENTER //

// INDTÆGTER OG UDGIFTER
let indtaegtInput = document.getElementById("indtaegt");
let udgiftInput = document.getElementById("udgift");

let indtaegtKategori = document.getElementById("indtaegtKategori");
let udgiftKategori = document.getElementById("udgiftKategori");

let indtaegtKnap = document.getElementById("tilfoejIndtaegt");
let udgiftKnap = document.getElementById("tilfoejUdgift");

// OPSPARING
const maalInput = document.getElementById("opsparingsmaal");
const opsparingInput = document.getElementById("opsparingBeloeb");

const gemMaalKnap = document.getElementById("gemMaal");
const tilfoejOpsparingKnap = document.getElementById("tilfoejOpsparing");
const haevOpsparingKnap = document.getElementById("haevOpsparing");

// PROGRESSBAR
const progressBar = document.querySelector(".progress-bar");
const progressText = document.getElementById("progress-text");
const opsparingStatus = document.getElementById("opsparingStatus");

// 3. FUNKTIONER TIL BUDGETTET //

// FUNKTION: Beregner og viser budgettet
function renderBudget() {

    // Nulstiller tallene, så de beregnes forfra
    indtaegter = 0;
    udgifter = 0;

    // LOOP: Gennemgår alle transaktioner
    for (const transaktion of transaktioner) {

        if (transaktion.type === "indtægt") {
            indtaegter += transaktion.beloeb;

        } else if (transaktion.type === "udgift") {
            udgifter += transaktion.beloeb;
        }
    }

    // Beregner rådighedsbeløbet
    raadighed = indtaegter - udgifter - opsparet;

    // DOM: Finder budgetkortene
    let indtaegtKort = document.getElementById("samletIndtaegt");
    let udgiftKort = document.getElementById("samletUdgift");
    let saldoKort = document.getElementById("saldo");
    let opsparingKort = document.getElementById("samletOpsparing");

    // Opdaterer kortene, hvis de findes på siden
    if (indtaegtKort) {
        indtaegtKort.textContent = indtaegter;
    }

    if (udgiftKort) {
        udgiftKort.textContent = udgifter;
    }

    if (saldoKort) {
        saldoKort.textContent = raadighed;
    }

    if (opsparingKort) {
        opsparingKort.textContent = opsparet;
    }
}

// 4. FUNKTIONER TIL TRANSAKTIONER //

// FUNKTION: Tilføjer en ny transaktion
function tilfoejTransaktion(beloeb, type, kategori) {

    // PUSH: Tilføjer et objekt til arrayet
    transaktioner.push({
        id: Date.now(),
        beloeb: beloeb,
        type: type,
        kategori: kategori
    });

    // LOCALSTORAGE: Gemmer transaktionerne i browseren
    localStorage.setItem("transaktioner", JSON.stringify(transaktioner));

    // Opdaterer budgettet og listen
    renderBudget();
    renderTransaktioner();
}


// FUNKTION: Viser transaktionerne på hjemmesiden
function renderTransaktioner() {

    const list = document.getElementById("transaktionListe");

    // Stopper funktionen, hvis listen ikke findes
    if (!list) {
        return;
    }

    // Tømmer den gamle liste
    list.innerHTML = "";

    // BETINGELSE: Hvis der ikke er nogen transaktioner
    if (transaktioner.length === 0) {
        list.innerHTML = "<li>Ingen posteringer endnu</li>";
    }

    // LOOP: Gennemgår transaktionerne
    for (const transaktion of transaktioner) {

        // Opretter et nyt listeelement
        const li = document.createElement("li");

        // Viser kategori og beløb
        li.textContent =
            `${transaktion.kategori}: ${transaktion.beloeb} kr (${transaktion.type})`;

        // Opretter en Fjern-knap
        const fjernKnap = document.createElement("button");
        fjernKnap.textContent = "Fjern";

        // EVENT: Fjerner transaktionen ved klik
        fjernKnap.addEventListener("click", function () {
            fjernTransaktion(transaktion.id);
        });

        // Tilføjer knappen til listeelementet
        li.appendChild(fjernKnap);

        // Tilføjer listeelementet til HTML
        list.appendChild(li);
    }
}

// FUNKTION: Fjerner en transaktion
function fjernTransaktion(id) {

    // FIND: Finder transaktionen, før den fjernes
    const fjernet = transaktioner.find(function (transaktion) {
        return transaktion.id === id;
    });

    // BETINGELSE: Retter opsparingen, hvis det var en opsparingspostering
    if (fjernet && fjernet.type === "opsparing") {
        if (fjernet.kategori === "Indsat på opsparing") {
            opsparet = Math.max(0, opsparet - fjernet.beloeb);
        } else {
            opsparet = opsparet + fjernet.beloeb;
        }
    }

    // FILTER: Opretter et nyt array uden den valgte transaktion
    transaktioner = transaktioner.filter(function (transaktion) {
        return transaktion.id !== id;
    });

    // LOCALSTORAGE: Gemmer den opdaterede liste
    localStorage.setItem("transaktioner", JSON.stringify(transaktioner));

    // Opdaterer budget, liste og opsparing
    renderBudget();
    renderTransaktioner();
    renderOpsparing();
}

// 5. FUNKTION TIL OPSPARING //

// FUNKTION: Opdaterer progressbaren
function renderOpsparing() {

    // Gemmer opsparingen i browseren
    localStorage.setItem("opsparet", opsparet);
    localStorage.setItem("opsparingsmaal", opsparingsmaal);

    // Stopper visningen, hvis elementerne ikke findes
    if (!opsparingStatus || !progressBar || !progressText) {
        return;
    }

    // Viser opsparet beløb og opsparingsmål
    opsparingStatus.textContent =
        opsparet + " / " + opsparingsmaal + " kr.";

    if (opsparingsmaal === 0) {

        progressBar.style.height = "0%";
        progressText.textContent = "";

        return;
    }

    // Beregner procentdelen af opsparingsmålet
    let procent = (opsparet / opsparingsmaal) * 100;

    // Progressbaren må højst fylde 100%
    let barProcent = Math.min(100, procent);

    // DOM: Opdaterer progressbarens højde
    progressBar.style.height = barProcent + "%";

    // Viser procenten under progressbaren
    progressText.textContent = Math.round(procent) + "%";
}

// 6. EVENTS: INDTÆGTER OG UDGIFTE //

// EVENT: Når brugeren klikker på "Tilføj indtægt"
indtaegtKnap?.addEventListener("click", function () {

    // Henter beløbet fra inputfeltet
    let beloeb = Number(indtaegtInput.value);

    // Henter den valgte kategori
    let kategori = indtaegtKategori.value;

    // BETINGELSE: Kontrollerer at beløbet er større end 0
    if (beloeb > 0) {

        tilfoejTransaktion(beloeb, "indtægt", kategori);

        // Tømmer inputfeltet
        indtaegtInput.value = "";

    } else {
        alert("Indtast et gyldigt beløb");
    }
});


// EVENT: Når brugeren klikker på "Tilføj udgift"
udgiftKnap?.addEventListener("click", function () {

    let beloeb = Number(udgiftInput.value);
    let kategori = udgiftKategori.value;

    if (beloeb > 0) {

        tilfoejTransaktion(beloeb, "udgift", kategori);

        // Tømmer inputfeltet
        udgiftInput.value = "";

    } else {
        alert("Indtast et gyldigt beløb");
    }
});

// 7. EVENTS: OPSPARING // 

// EVENT: Gemmer brugerens opsparingsmål
gemMaalKnap?.addEventListener("click", function () {

    let maal = Number(maalInput.value);

    if (maal > 0) {

        opsparingsmaal = maal;

        // Opdaterer progressbaren
        renderOpsparing();

        // Tømmer inputfeltet
        maalInput.value = "";

    } else {
        alert("Indtast et gyldigt opsparingsmål");
    }
});


// EVENT: Indsætter penge på opsparingen
tilfoejOpsparingKnap?.addEventListener("click", function () {

    let beloeb = Number(opsparingInput.value);

    if (beloeb > 0) {

        // Lægger beløbet til opsparingen
        opsparet = opsparet + beloeb;

        // Tilføjer opsparingen til Mine posteringer
        tilfoejTransaktion(beloeb, "opsparing", "Indsat på opsparing");

        // Opdaterer både budgettet og progressbaren
        renderBudget();
        renderOpsparing();

        // Tømmer inputfeltet
        opsparingInput.value = "";

    } else {
        alert("Indtast et gyldigt beløb");
    }
});


// EVENT: Hæver penge fra opsparingen
haevOpsparingKnap?.addEventListener("click", function () {

    let beloeb = Number(opsparingInput.value);

    if (beloeb <= 0) {

        alert("Indtast et gyldigt beløb");

    } else if (beloeb > opsparet) {

        alert("Du kan ikke hæve mere, end du har sparet op");

    } else {

        // Trækker beløbet fra opsparingen
        opsparet = opsparet - beloeb;

        // Viser hævningen under Mine posteringer
        tilfoejTransaktion(beloeb, "opsparing", "Hævet fra opsparing");

        // Opdaterer både budgettet og progressbaren
        renderBudget();
        renderOpsparing();

        // Tømmer inputfeltet
        opsparingInput.value = "";
    }
});


// 8. VISER DATA VED SIDENS START //

// Viser budget og posteringer, når hjemmesiden åbnes
renderBudget();
renderTransaktioner();

// Viser opsparingen, når hjemmesiden åbnes
renderOpsparing();

// 9. FUNKTION TIL UDGIFTSFORDELING //

// FUNKTION: Beregner udgifter fordelt på kategorier
function beregnUdgiftsfordeling() {

    // Opretter et tomt objekt til kategorierne
    let kategorier = {};

    // LOOP: Gennemgår alle transaktioner
    for (const transaktion of transaktioner) {

        // Medregner kun udgifter
        if (transaktion.type === "udgift") {

            let kategori = transaktion.kategori;

            // Opretter kategorien, hvis den ikke findes
            if (!kategorier[kategori]) {
                kategorier[kategori] = 0;
            }

            // Lægger beløbet til kategorien
            kategorier[kategori] += transaktion.beloeb;
        }
    }

    return kategorier;
}

// 9. Cirkeldiagram

// FUNKTION: Viser udgiftsfordelingen som cirkeldiagram
function renderUdgiftsdiagram() {

    // DOM: Finder HTML-elementerne
    let diagram = document.getElementById("udgiftsdiagram");
    let kategoriListe = document.getElementById("diagramKategorier");

    // Stopper funktionen, hvis elementerne ikke findes
    if (!diagram || !kategoriListe) {
        return;
    }

    // Tømmer den gamle kategorioversigt
    kategoriListe.innerHTML = "";

    // Henter udgifter fordelt på kategorier
    let kategorier = beregnUdgiftsfordeling();

    // Farver til cirkeldiagrammet
    let farver = [
        "#879b83",
        "#243628",
        "#bca683",
        "#d8dfd3"
    ];

    // Hvis brugeren ikke har nogen udgifter
    if (udgifter === 0) {
        diagram.style.background = "#d8dfd3";
        kategoriListe.textContent = "Ingen udgifter registreret endnu.";
        return;
    }

    let start = 0;
    let farveIndex = 0;
    let diagramDele = [];

    // LOOP: Gennemgår alle udgiftskategorier
    for (let kategori in kategorier) {

        // Beregner kategoriens procentvise andel
        let procent = (kategorier[kategori] / udgifter) * 100;

        let slut = start + procent;

        // Vælger en farve fra arrayet
        let farve = farver[farveIndex % farver.length];

        // Tilføjer kategoriens del af cirklen
        diagramDele.push(
            `${farve} ${start}% ${slut}%`
        );

        // DOM: Opretter en række til kategorien
        let raekke = document.createElement("div");
        raekke.className = "diagram-raekke";

        // Opretter kategoriens farvemarkering
        let farveFelt = document.createElement("span");
        farveFelt.className = "kategori-farve";
        farveFelt.style.backgroundColor = farve;

        // Opretter kategoriens navn
        let navn = document.createElement("span");
        navn.textContent = kategori;

        // Opretter beløb og procent
        let beloeb = document.createElement("span");
        beloeb.className = "kategori-beloeb";

        beloeb.textContent =
            kategorier[kategori].toLocaleString("da-DK") +
            " kr. (" + Math.round(procent) + "%)";

        // Tilføjer elementerne til rækken
        raekke.appendChild(farveFelt);
        raekke.appendChild(navn);
        raekke.appendChild(beloeb);

        // Tilføjer rækken til kategorioversigten
        kategoriListe.appendChild(raekke);

        start = slut;
        farveIndex++;
    }

    // DOM: Viser det færdige cirkeldiagram
    diagram.style.background =
        `conic-gradient(${diagramDele.join(", ")})`;
}

// Viser cirkeldiagrammet ved sidens start
renderUdgiftsdiagram();
