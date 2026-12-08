// 1. VARIABLE OG DATA

// Henter gemte transaktioner fra localStorage
let transaktioner = JSON.parse(localStorage.getItem("transaktioner")) || [];

// Henter gemte budgetkategorier 
let budgetKategorier =
    JSON.parse(localStorage.getItem("budgetKategorier")) || [];

// Variable til budgettet
let indtaegter = 0;
let udgifter = 0;
let raadighed = 0;

// Henter gemte opsparingsbeløb
let opsparet = Number(localStorage.getItem("opsparet")) || 0;
let opsparingsmaal = Number(localStorage.getItem("opsparingsmaal")) || 0;


// 2. DOM: FINDER HTML-ELEMENTER

// Indtægter og udgifter
let indtaegtInput = document.getElementById("indtaegt");
let udgiftInput = document.getElementById("udgift");

let indtaegtKategori = document.getElementById("indtaegtKategori");
let udgiftKategori = document.getElementById("udgiftKategori");

let indtaegtKnap = document.getElementById("tilfoejIndtaegt");
let udgiftKnap = document.getElementById("tilfoejUdgift");

// Opsparing
const maalInput = document.getElementById("opsparingsmaal");
const opsparingInput = document.getElementById("opsparingBeloeb");

const gemMaalKnap = document.getElementById("gemMaal");
const tilfoejOpsparingKnap = document.getElementById("tilfoejOpsparing");
const haevOpsparingKnap = document.getElementById("haevOpsparing");

// Progressbar
const progressBar = document.querySelector(".progress-bar");
const progressText = document.getElementById("progress-text");
const opsparingStatus = document.getElementById("opsparingStatus");


// 3. FUNKTIONER TIL BUDGETTET

// Beregner og viser budgettet
function renderBudget() {

    // Nulstiller tallene, så de beregnes forfra
    indtaegter = 0;
    udgifter = 0;

    // Gennemgår alle transaktioner
    for (const transaktion of transaktioner) {

        if (transaktion.type === "indtægt") {
            indtaegter += transaktion.beloeb;

        } else if (transaktion.type === "udgift") {
            udgifter += transaktion.beloeb;
        }
    }

    // Beregner rådighedsbeløbet
    raadighed = indtaegter - udgifter - opsparet;

    // Finder budgetkortene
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


// 4. FUNKTIONER TIL TRANSAKTIONER

// 4.1 Tilføjer en ny transaktion

function tilfoejTransaktion(beloeb, type, kategori) {

    // Tilføjer et objekt til arrayet
    transaktioner.push({
        id: Date.now(),
        beloeb: beloeb,
        type: type,
        kategori: kategori
    });

    // Gemmer transaktionerne i browseren
    localStorage.setItem("transaktioner", JSON.stringify(transaktioner));

    renderBudget();
    renderTransaktioner();
    renderUdgiftsdiagram(); // Opdaterer cirkeldiagrammet
}


// 4.2 Viser transaktionerne

function renderTransaktioner() {

    const list = document.getElementById("transaktionListe");

    // Stopper funktionen, hvis listen ikke findes
    if (!list) {
        return;
    }

    list.innerHTML = "";

    if (transaktioner.length === 0) {
        list.innerHTML = "<li>Ingen posteringer endnu</li>";
    }

    // Opretter et listeelement for hver transaktion
    for (const transaktion of transaktioner) {

        const li = document.createElement("li");

        li.textContent =
            `${transaktion.kategori}: ${transaktion.beloeb} kr (${transaktion.type})`;

        // Opretter en Fjern-knap
        const fjernKnap = document.createElement("button");
        fjernKnap.textContent = "Fjern";

        fjernKnap.addEventListener("click", function () {
            fjernTransaktion(transaktion.id);
        });

        li.appendChild(fjernKnap);
        list.appendChild(li);
    }
}


// 4.3 Fjerner en transaktion

function fjernTransaktion(id) {

    // Finder den valgte transaktion
    const fjernet = transaktioner.find(function (transaktion) {
        return transaktion.id === id;
    });

    // Retter opsparingen, hvis det var en opsparingspostering
    if (fjernet && fjernet.type === "opsparing") {

        if (fjernet.kategori === "Indsat på opsparing") {
            opsparet = Math.max(0, opsparet - fjernet.beloeb);

        } else {
            opsparet = opsparet + fjernet.beloeb;
        }
    }

    // Beholder alle andre transaktioner
    transaktioner = transaktioner.filter(function (transaktion) {
        return transaktion.id !== id;
    });

    localStorage.setItem("transaktioner", JSON.stringify(transaktioner));

    // Opdaterer visningen
    renderBudget();
    renderUdgiftsdiagram(); // Opdaterer cirkeldiagrammet
    renderTransaktioner();
    renderOpsparing();
}


// 5. FUNKTION TIL OPSPARING

function renderOpsparing() {

    // Gemmer opsparingen i browseren
    localStorage.setItem("opsparet", opsparet);
    localStorage.setItem("opsparingsmaal", opsparingsmaal);

    // Stopper visningen, hvis elementerne ikke findes
    if (!opsparingStatus || !progressBar || !progressText) {
        return;
    }

    opsparingStatus.textContent =
        opsparet + " / " + opsparingsmaal + " kr.";

    // Hvis der ikke er oprettet et opsparingsmål
    if (opsparingsmaal === 0) {

        progressBar.style.height = "0%";
        progressText.textContent = "";

        return;
    }

    // Beregner procentdelen af opsparingsmålet
    let procent = (opsparet / opsparingsmaal) * 100;

    // Progressbaren må højst fylde 100%
    let barProcent = Math.min(100, procent);

    progressBar.style.height = barProcent + "%";
    progressText.textContent = Math.round(procent) + "%";
}


// 6. EVENTS: INDTÆGTER OG UDGIFTER

// 6.1 Tilføj indtægt

indtaegtKnap?.addEventListener("click", function () {

    let beloeb = Number(indtaegtInput.value);
    let kategori = indtaegtKategori.value;

    // Kontrollerer at beløbet er større end 0
    if (beloeb > 0) {

        tilfoejTransaktion(beloeb, "indtægt", kategori);
        indtaegtInput.value = "";

    } else {
        alert("Indtast et gyldigt beløb");
    }
});


// 6.2 Tilføj udgift

udgiftKnap?.addEventListener("click", function () {

    let beloeb = Number(udgiftInput.value);
    let kategori = udgiftKategori.value;

    if (beloeb > 0) {

        tilfoejTransaktion(beloeb, "udgift", kategori);
        udgiftInput.value = "";

    } else {
        alert("Indtast et gyldigt beløb");
    }
});


// 7. EVENTS: OPSPARING

// 7.1 Gemmer opsparingsmålet

gemMaalKnap?.addEventListener("click", function () {

    let maal = Number(maalInput.value);

    if (maal > 0) {

        opsparingsmaal = maal;

        renderOpsparing();
        maalInput.value = "";

    } else {
        alert("Indtast et gyldigt opsparingsmål");
    }
});


// 7.2 Indsætter penge på opsparingen

tilfoejOpsparingKnap?.addEventListener("click", function () {

    let beloeb = Number(opsparingInput.value);

    if (beloeb > 0) {

        opsparet = opsparet + beloeb;

        // Tilføjer opsparingen til Mine posteringer
        tilfoejTransaktion(beloeb, "opsparing", "Indsat på opsparing");

        renderBudget();
        renderOpsparing();

        opsparingInput.value = "";

    } else {
        alert("Indtast et gyldigt beløb");
    }
});


// 7.3 Hæver penge fra opsparingen

haevOpsparingKnap?.addEventListener("click", function () {

    let beloeb = Number(opsparingInput.value);

    if (beloeb <= 0) {

        alert("Indtast et gyldigt beløb");

    } else if (beloeb > opsparet) {

        alert("Du kan ikke hæve mere, end du har sparet op");

    } else {

        opsparet = opsparet - beloeb;

        // Tilføjer hævningen til Mine posteringer
        tilfoejTransaktion(beloeb, "opsparing", "Hævet fra opsparing");

        renderBudget();
        renderOpsparing();

        opsparingInput.value = "";
    }
});


// 8. VISER DATA VED SIDENS START

renderBudget();
renderTransaktioner();
renderOpsparing();


// 9. UDGIFTSFORDELING

// Beregner udgifter fordelt på kategorier

function beregnUdgiftsfordeling() {

    let kategorier = {};

    for (const transaktion of transaktioner) {

        // Medregner kun udgifter
        if (transaktion.type === "udgift") {

            let kategori = transaktion.kategori;

            // Opretter kategorien, hvis den ikke findes
            if (!kategorier[kategori]) {
                kategorier[kategori] = 0;
            }

            kategorier[kategori] += transaktion.beloeb;
        }
    }

    return kategorier;
}


// 10. CIRKELDIAGRAM

// Gemmer diagrammet, så det kan opdateres
let udgiftsChart = null;

function renderUdgiftsdiagram() {

    let diagram = document.getElementById("udgiftsdiagram");
    let kategoriListe = document.getElementById("diagramKategorier");

    // Stopper funktionen, hvis elementerne ikke findes
    if (!diagram || !kategoriListe) {
        return;
    }

    let kategorier = beregnUdgiftsfordeling();

    // Farver til diagrammet
    let farver = [
        "#879b83",
        "#243628",
        "#bca683",
        "#d8dfd3"
    ];

    // Fjerner det tidligere diagram
    if (udgiftsChart) {
        udgiftsChart.destroy();
        udgiftsChart = null;
    }

    kategoriListe.innerHTML = "";

    // Hvis der ikke er registreret udgifter
    if (udgifter === 0) {

        diagram.innerHTML = "";
        kategoriListe.textContent = "Ingen udgifter registreret endnu.";

        return;
    }

    // Henter kategorier og beløb fra objektet
    let labels = Object.keys(kategorier);
    let beloeb = Object.values(kategorier);

    // Opretter et canvas til Chart.js
    diagram.innerHTML = "<canvas id='udgiftsCanvas'></canvas>";

    let ctx = document.getElementById("udgiftsCanvas");

    // 10.1 Opretter cirkeldiagrammet

    udgiftsChart = new Chart(ctx, {

        type: "pie",

        data: {
            labels: labels,

            datasets: [{
                data: beloeb,
                backgroundColor: farver,
                borderWidth: 2
            }]
        },

        options: {
            responsive: true,

            plugins: {

                legend: {
                    display: false
                },

                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return context.label + ": " +
                                context.raw.toLocaleString("da-DK") + " kr.";
                        }
                    }
                }
            }
        }
    });


    // 10.2 Kategorioversigt under diagrammet

    let farveIndex = 0;

    for (let kategori in kategorier) {

        // Beregner kategoriens procentdel af udgifterne
        let procent = (kategorier[kategori] / udgifter) * 100;

        let raekke = document.createElement("div");
        raekke.className = "diagram-raekke";

        // Farvemarkering
        let farveFelt = document.createElement("span");
        farveFelt.className = "kategori-farve";

        let farve = farver[farveIndex % farver.length];
        farveFelt.style.backgroundColor = farve;

        // Kategorinavn
        let navn = document.createElement("span");
        navn.textContent = kategori;

        // Beløb og procent
        let beloebTekst = document.createElement("span");
        beloebTekst.className = "kategori-beloeb";

        beloebTekst.textContent =
            kategorier[kategori].toLocaleString("da-DK") +
            " kr. (" + Math.round(procent) + "%)";

        // Samler elementerne i en række
        raekke.appendChild(farveFelt);
        raekke.appendChild(navn);
        raekke.appendChild(beloebTekst);

        kategoriListe.appendChild(raekke);

        farveIndex++;
    }
}

// Viser diagrammet ved sidens start
renderUdgiftsdiagram();


// 11. MIT BUDGET
// 11. MIT BUDGET

// Finder HTML-elementerne
const kategoriType = document.getElementById("kategoriType");
const kategoriNavn = document.getElementById("kategoriNavn");
const planlagtBeloeb = document.getElementById("planlagtBeloeb");
const faktiskBeloeb = document.getElementById("faktiskBeloeb");
const tilfoejKategoriKnap = document.getElementById("tilfoejKategori");

// Gemmer kategorierne i HTML-tabellen
function renderKategorier() {
    const kategoriListe = document.getElementById("kategoriListe");

    if (!kategoriListe) return;

    kategoriListe.innerHTML = "";

    budgetKategorier.forEach(function (kategori) {
        const raekke = document.createElement("tr");

        raekke.innerHTML = `
            <td>${kategori.type}</td>
            <td>${kategori.navn}</td>
            <td>${kategori.planlagtBeloeb} kr.</td>
            <td>${kategori.faktiskBeloeb} kr.</td>
        `;

        kategoriListe.appendChild(raekke);
    });
}

// Tilføjer en ny kategori
tilfoejKategoriKnap?.addEventListener("click", function () {
    const type = kategoriType.value;
    const navn = kategoriNavn.value.trim();
    const planlagt = Number(planlagtBeloeb.value);
    const faktisk = Number(faktiskBeloeb.value);

    if (navn === "" || planlagt < 0 || faktisk < 0) {
        alert("Udfyld kategorinavn og gyldige beløb.");
        return;
    }

    const kategori = {
        id: Date.now(),
        type: type,
        navn: navn,
        planlagtBeloeb: planlagt,
        faktiskBeloeb: faktisk
    };

    budgetKategorier.push(kategori);

    localStorage.setItem(
        "budgetKategorier",
        JSON.stringify(budgetKategorier)
    );

    renderKategorier();

    kategoriNavn.value = "";
    planlagtBeloeb.value = "";
    faktiskBeloeb.value = "";
});

// Viser kategorierne, når siden åbnes
renderKategorier();

// 11.1 Finder HTML-elementerne

const planlagtInput = document.getElementById("planlagtBeloeb");
const faktiskInput = document.getElementById("faktiskBeloeb");
const forskelOutput = document.getElementById("raadighedsForskel");


// 11.2 Beregner forskellen mellem planlagt og faktisk beløb

if (planlagtInput && faktiskInput && forskelOutput) {

    // Henter gemte beløb fra localStorage
    planlagtInput.value =
        localStorage.getItem("planlagtBeloeb") || "";

    faktiskInput.value =
        localStorage.getItem("faktiskBeloeb") || "";

    function renderRaadighed() {

        let planlagt = Number(planlagtInput.value);
        let faktisk = Number(faktiskInput.value);

        let forskel = planlagt - faktisk;

        forskelOutput.textContent =
            forskel.toLocaleString("da-DK");

        // Gemmer beløbene i browseren
        localStorage.setItem("planlagtBeloeb", planlagtInput.value);
        localStorage.setItem("faktiskBeloeb", faktiskInput.value);
    }

    // Opdaterer resultatet, når beløbene ændres
    planlagtInput.addEventListener("input", renderRaadighed);
    faktiskInput.addEventListener("input", renderRaadighed);

    renderRaadighed();
}


// 12. DEL REGNINGEN

// Kører kun koden på undersiden Del regningen

if (document.querySelector(".delregning")) {

    // 12.1 Variable og data

    // Henter gemte kontakter og regninger
    let kontakter =
        JSON.parse(localStorage.getItem("kontakter")) || [];

    let regninger =
        JSON.parse(localStorage.getItem("regninger")) || [];


    // 12.2 Finder HTML-elementerne

    const regningNavn = document.getElementById("regningNavn");
    const regningBeloeb = document.getElementById("regningBeloeb");

    const deltagerListe = document.getElementById("deltagerListe");

    const kontaktNavn = document.getElementById("kontaktNavn");
    const tilfoejKontaktKnap = document.getElementById("tilfoejKontakt");

    const regningBetaler = document.getElementById("regningBetaler");
    const gemRegningKnap = document.getElementById("gemRegning");

    const fordelingsListe = document.getElementById("fordelingsListe");
    const regningStatus = document.getElementById("regningStatus");
    const regningTotal = document.getElementById("regningTotal");

    const regningsliste = document.getElementById("regningsliste");


    // 12.3 Formatering af beløb

    // Viser beløb med højst to decimaler
    function formaterBeloeb(beloeb) {

        return beloeb.toLocaleString("da-DK", {
            maximumFractionDigits: 2
        });
    }


    // 12.4 Finder valgte deltagere

    function valgteDeltagere() {

        let deltagere = [];

        let checkboxes = deltagerListe.querySelectorAll(
            "input[type='checkbox']:checked"
        );

        // Tilføjer de valgte deltagere til arrayet
        for (const checkbox of checkboxes) {
            deltagere.push(checkbox.value);
        }

        return deltagere;
    }


    // 12.5 Viser kontaktlisten

    function renderKontakter(valgte = ["Mig"]) {

        deltagerListe.innerHTML = "";

        // Samler brugeren og kontakterne
        let personer = ["Mig", ...kontakter];

        for (const person of personer) {

            let raekke = document.createElement("div");
            raekke.className = "kontakt-raekke";

            let label = document.createElement("label");
            label.className = "deltager";

            // Opretter en checkbox til hver person
            let checkbox = document.createElement("input");

            checkbox.type = "checkbox";
            checkbox.value = person;
            checkbox.checked = valgte.includes(person);

            // Opdaterer fordelingen ved ændring
            checkbox.addEventListener("change", function () {

                renderBetalere();
                renderFordeling();
            });

            label.appendChild(checkbox);

            label.appendChild(
                document.createTextNode(" " + person)
            );

            raekke.appendChild(label);

            // Brugeren kan ikke slette sig selv
            if (person !== "Mig") {

                let sletKnap = document.createElement("button");

                sletKnap.type = "button";
                sletKnap.className = "slet-kontakt";
                sletKnap.textContent = "×";
                sletKnap.title = "Slet " + person;
                sletKnap.setAttribute("aria-label", "Slet " + person);

                sletKnap.addEventListener("click", function () {
                    sletKontakt(person);
                });

                raekke.appendChild(sletKnap);
            }

            deltagerListe.appendChild(raekke);
        }

        renderBetalere();
        renderFordeling();
    }


    // 12.6 Sletter en kontakt

    function sletKontakt(navn) {

        if (!confirm("Vil du slette " + navn + "?")) {
            return;
        }

        // Beholder de øvrige valgte deltagere
        let deltagere = valgteDeltagere().filter(function (person) {
            return person !== navn;
        });

        // Fjerner kontakten fra arrayet
        kontakter = kontakter.filter(function (kontakt) {
            return kontakt !== navn;
        });

        localStorage.setItem(
            "kontakter",
            JSON.stringify(kontakter)
        );

        renderKontakter(deltagere);
    }


    // 12.7 Opdaterer dropdown-menuen

    function renderBetalere() {

        let deltagere = valgteDeltagere();

        // Husker den tidligere valgte betaler
        let tidligereBetaler = regningBetaler.value;

        regningBetaler.innerHTML = "";

        // Kun valgte deltagere kan vælges som betaler
        for (const deltager of deltagere) {

            let option = document.createElement("option");

            option.value = deltager;
            option.textContent = deltager;

            regningBetaler.appendChild(option);
        }

        // Beholder den tidligere betaler, hvis muligt
        if (deltagere.includes(tidligereBetaler)) {
            regningBetaler.value = tidligereBetaler;
        }
    }


    // 12.8 Tilføjer en kontakt

    tilfoejKontaktKnap.addEventListener("click", function () {

        let navn = kontaktNavn.value.trim();

        if (navn === "") {
            alert("Indtast et navn");
            return;
        }

        // Undgår at den samme kontakt tilføjes flere gange
        let findes = kontakter.some(function (kontakt) {
            return kontakt.toLowerCase() === navn.toLowerCase();
        });

        if (navn.toLowerCase() === "mig" || findes) {
            alert("Kontakten findes allerede");
            return;
        }

        let deltagere = valgteDeltagere();

        kontakter.push(navn);

        // Vælger automatisk den nye kontakt
        deltagere.push(navn);

        localStorage.setItem(
            "kontakter",
            JSON.stringify(kontakter)
        );

        kontaktNavn.value = "";

        renderKontakter(deltagere);
    });


    // 12.9 Beregner fordelingen af regningen

    function beregnFordeling(beloeb, deltagere, betaler) {

        let fordeling = [];

        if (deltagere.length === 0) {
            return fordeling;
        }

        // Omregner beløbet til øre for at undgå afrundingsfejl
        let samletOere = Math.round(beloeb * 100);

        let andel = Math.floor(
            samletOere / deltagere.length
        );

        let rest = samletOere % deltagere.length;

        // Beregner hver deltagers andel
        for (let i = 0; i < deltagere.length; i++) {

            let deltager = deltagere[i];
            let deltagerAndel = andel;

            // Fordeler eventuelle resterende øre
            if (i < rest) {
                deltagerAndel++;
            }

            // Betaleren skylder ikke sig selv penge
            if (deltager !== betaler) {

                fordeling.push({
                    fra: deltager,
                    til: betaler,
                    beloeb: deltagerAndel / 100
                });
            }
        }

        return fordeling;
    }


    // 12.10 Beregner brugerens gæld eller tilgodehavende

    function beregnRegningResultat(fordeling) {

        let tilgode = 0;
        let gaeld = 0;

        for (const betaling of fordeling) {

            // Hvis andre skylder brugeren penge
            if (betaling.til === "Mig") {
                tilgode += betaling.beloeb;
            }

            // Hvis brugeren skylder andre penge
            if (betaling.fra === "Mig") {
                gaeld += betaling.beloeb;
            }
        }

        if (gaeld > 0) {

            return {
                status: "Du skylder i alt",
                beloeb: gaeld,
                klasse: "regning-gaeld"
            };
        }

        return {
            status: "Samlet tilgodehavende",
            beloeb: tilgode,
            klasse: "regning-tilgode"
        };
    }


    // 12.11 Opretter en række til fordelingen

    function opretFordelingsRaekke(betaling) {

        let raekke = document.createElement("div");
        raekke.className = "fordeling-raekke";

        let tekst = document.createElement("span");

        // Tilpasser teksten efter hvem der skylder penge
        if (betaling.fra === "Mig") {

            tekst.textContent =
                "Du skylder " + betaling.til;

        } else if (betaling.til === "Mig") {

            tekst.textContent =
                betaling.fra + " skylder dig";

        } else {

            tekst.textContent =
                betaling.fra + " skylder " + betaling.til;
        }

        let beloeb = document.createElement("span");

        beloeb.className = "fordeling-beloeb";

        beloeb.textContent =
            formaterBeloeb(betaling.beloeb) + " kr.";

        raekke.appendChild(tekst);
        raekke.appendChild(beloeb);

        return raekke;
    }


    // 12.12 Viser fordelingen af regningen

    function renderFordeling() {

        let beloeb = Number(regningBeloeb.value);
        let deltagere = valgteDeltagere();
        let betaler = regningBetaler.value;

        // Nulstiller den tidligere fordeling
        fordelingsListe.innerHTML = "";

        regningTotal.textContent = "0";
        regningTotal.className = "";

        regningStatus.textContent =
            "Samlet tilgodehavende";

        // Kontrollerer at oplysningerne er gyldige
        if (
            !Number.isFinite(beloeb) ||
            beloeb <= 0 ||
            deltagere.length < 2 ||
            !deltagere.includes(betaler)
        ) {

            fordelingsListe.textContent =
                "Indtast et beløb og vælg mindst to deltagere.";

            return;
        }

        let fordeling = beregnFordeling(
            beloeb,
            deltagere,
            betaler
        );

        // Viser hver deltagers betaling
        for (const betaling of fordeling) {

            fordelingsListe.appendChild(
                opretFordelingsRaekke(betaling)
            );
        }

        // Viser brugerens samlede resultat
        let resultat = beregnRegningResultat(fordeling);

        regningStatus.textContent = resultat.status;

        regningTotal.textContent =
            formaterBeloeb(resultat.beloeb);

        regningTotal.className = resultat.klasse;
    }


    // 12.13 Opdaterer fordelingen automatisk

    regningBeloeb.addEventListener("input", renderFordeling);

    regningBetaler.addEventListener("change", renderFordeling);


    // 12.14 Gemmer en regning

    gemRegningKnap.addEventListener("click", function () {

        let navn = regningNavn.value.trim();
        let beloeb = Number(regningBeloeb.value);
        let deltagere = valgteDeltagere();
        let betaler = regningBetaler.value;

        // Kontrollerer regningens navn
        if (navn === "") {
            alert("Indtast regningens navn");
            return;
        }

        // Kontrollerer beløbet
        if (
            !Number.isFinite(beloeb) ||
            beloeb <= 0 ||
            !regningBeloeb.checkValidity()
        ) {

            alert("Indtast et gyldigt beløb");
            return;
        }

        // Der skal være mindst to deltagere
        if (deltagere.length < 2) {
            alert("Vælg mindst to deltagere");
            return;
        }

        if (!deltagere.includes(betaler)) {
            alert("Vælg, hvem der betalte");
            return;
        }

        // Opretter et objekt med regningens oplysninger
        let regning = {

            id: Date.now(),
            navn: navn,
            beloeb: beloeb,
            deltagere: deltagere,
            betaler: betaler,
            dato: new Date().toLocaleDateString("da-DK")
        };

        // Tilføjer regningen til arrayet
        regninger.push(regning);

        localStorage.setItem(
            "regninger",
            JSON.stringify(regninger)
        );

        renderRegninger();

        // Nulstiller formularen
        regningNavn.value = "";
        regningBeloeb.value = "";

        renderKontakter(["Mig"]);
    });


    // 12.15 Viser gemte regninger

    function renderRegninger() {

        regningsliste.innerHTML = "";

        if (regninger.length === 0) {

            regningsliste.textContent =
                "Du har endnu ingen gemte regninger.";

            return;
        }

        // Opretter en boks for hver gemt regning
        for (const regning of regninger) {

            let boks = document.createElement("div");
            boks.className = "gemt-regning";

            let header = document.createElement("div");
            header.className = "gemt-regning-header";

            // Regningens navn
            let navn = document.createElement("h3");
            navn.textContent = regning.navn;

            // Sletknap
            let sletKnap = document.createElement("button");

            sletKnap.type = "button";
            sletKnap.className = "slet-regning";
            sletKnap.textContent = "Slet";

            sletKnap.addEventListener("click", function () {
                sletRegning(regning.id);
            });

            header.appendChild(navn);
            header.appendChild(sletKnap);

            boks.appendChild(header);

            // Regningens dato
            let dato = document.createElement("p");
            dato.textContent = regning.dato;

            boks.appendChild(dato);

            // Regningens samlede beløb
            let beloeb = document.createElement("p");

            beloeb.textContent =
                "Regningens beløb: " +
                formaterBeloeb(regning.beloeb) + " kr.";

            boks.appendChild(beloeb);

            // Viser hvem der betalte
            let betaler = document.createElement("p");

            betaler.textContent =
                "Betalt af: " + regning.betaler;

            boks.appendChild(betaler);

            // Beregner fordelingen af den gemte regning
            let fordeling = beregnFordeling(
                regning.beloeb,
                regning.deltagere,
                regning.betaler
            );

            for (const betaling of fordeling) {

                boks.appendChild(
                    opretFordelingsRaekke(betaling)
                );
            }

            // Viser brugerens samlede resultat
            let resultat = beregnRegningResultat(fordeling);

            let samlet = document.createElement("p");

            samlet.className = resultat.klasse;

            samlet.textContent =
                resultat.status + ": " +
                formaterBeloeb(resultat.beloeb) + " kr.";

            boks.appendChild(samlet);

            regningsliste.appendChild(boks);
        }
    }


    // 12.16 Sletter en gemt regning

    function sletRegning(id) {

        if (!confirm("Vil du slette denne regning?")) {
            return;
        }

        // Beholder alle andre regninger
        regninger = regninger.filter(function (regning) {
            return regning.id !== id;
        });

        localStorage.setItem(
            "regninger",
            JSON.stringify(regninger)
        );

        renderRegninger();
    }


    // 12.17 Viser data ved sidens start

    renderKontakter();
    renderRegninger();
}