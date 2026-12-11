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

// Login o popup 
/*
const loginKnap = document.getElementById("loginKnap");
const loginPopup = document.getElementById("loginPopup");
const lukPopup = document.getElementById("lukPopup");
*/

// 3. FUNKTIONER TIL BUDGETTET

// 3.1 Henter den aktuelle måneds kategorier

function hentAktueltBudget() {

    let kategorier =
        JSON.parse(localStorage.getItem("budgetKategorier")) || [];

    let dato = new Date();

    let aar = dato.getFullYear();
    let maaned = String(dato.getMonth() + 1).padStart(2, "0");

    let aktuelMaaned = aar + "-" + maaned;

    return kategorier.filter(function (kategori) {

        return kategori.maaned === aktuelMaaned;
    });
}

// Fælles beregning af budgettets beløb

function beregnBudgettal(kategorier) {

    let planlagteIndtaegter = 0;
    let faktiskeIndtaegter = 0;

    let planlagteUdgifter = 0;
    let faktiskeUdgifter = 0;

    let indsatOpsparing = 0;
    let haevetOpsparing = 0;

    for (const kategori of kategorier) {

        let planlagt = Number(kategori.planlagtBeloeb);
        let faktisk = Number(kategori.faktiskBeloeb);

        // Behandler opsparing separat

        if (kategori.opsparingspostering) {

            if (kategori.type === "udgift") {

                indsatOpsparing += faktisk;

            } else if (kategori.type === "indtægt") {

                haevetOpsparing += faktisk;
            }

        } else if (kategori.type === "indtægt") {

            planlagteIndtaegter += planlagt;
            faktiskeIndtaegter += faktisk;

        } else if (kategori.type === "udgift") {

            planlagteUdgifter += planlagt;
            faktiskeUdgifter += faktisk;
        }
    }

    // Beregner nettoopsparingen

    let nettoOpsparing = indsatOpsparing - haevetOpsparing;

    // Medregner kun positiv nettoopsparing som udgift

    faktiskeUdgifter += Math.max(0, nettoOpsparing);

    // Håndterer hævning af tidligere måneders opsparing

    let tilbagefoertePenge = Math.max(0, -nettoOpsparing);

    return {

        planlagteIndtaegter: planlagteIndtaegter,
        faktiskeIndtaegter: faktiskeIndtaegter,

        planlagteUdgifter: planlagteUdgifter,
        faktiskeUdgifter: faktiskeUdgifter,

        nettoOpsparing: nettoOpsparing,

        planlagtRaadighed:
            planlagteIndtaegter - planlagteUdgifter,

        faktiskRaadighed:
            faktiskeIndtaegter - faktiskeUdgifter + tilbagefoertePenge
    };
}

// 3.2 Beregner og viser budgettet

// 3.2 Beregner og viser budgettet

function renderBudget() {

    let kategorier = hentAktueltBudget();

    // Bruger den fælles beregningsfunktion

    let budgettal = beregnBudgettal(kategorier);

    indtaegter = budgettal.faktiskeIndtaegter;
    udgifter = budgettal.faktiskeUdgifter;
    raadighed = budgettal.faktiskRaadighed;

    // Finder budgetkortene

    let indtaegtKort = document.getElementById("samletIndtaegt");
    let udgiftKort = document.getElementById("samletUdgift");
    let saldoKort = document.getElementById("saldo");
    let opsparingKort = document.getElementById("samletOpsparing");

    // Opdaterer indtægter

    if (indtaegtKort) {

        indtaegtKort.textContent =
            indtaegter.toLocaleString("da-DK");
    }

    // Opdaterer udgifter

    if (udgiftKort) {

        udgiftKort.textContent =
            udgifter.toLocaleString("da-DK");
    }

    // Opdaterer rådighedsbeløbet

    if (saldoKort) {

        saldoKort.textContent =
            raadighed.toLocaleString("da-DK");
    }

    // Opdaterer den samlede opsparing

    if (opsparingKort) {

        opsparingKort.textContent =
            hentSamletNyOpsparing().toLocaleString("da-DK");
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
    renderUdgiftsdiagram();
}


// 4.2 Viser transaktionerne

// 4.2 Viser transaktionerne

function renderTransaktioner() {

    const list = document.getElementById("transaktionListe");

    // Stopper funktionen, hvis listen ikke findes

    if (!list) {
        return;
    }

    list.innerHTML = "";

    // Hvis der ikke findes nogen posteringer

    if (transaktioner.length === 0) {

        list.innerHTML = "<li>Ingen posteringer endnu</li>";

        return;
    }

    // Opretter et listeelement for hver transaktion

    for (const transaktion of transaktioner) {

        const li = document.createElement("li");

        li.className = "postering";

        // Viser kategoriens navn

        const kategori = document.createElement("span");

        kategori.textContent = transaktion.kategori;

        // Viser posteringens type

        const type = document.createElement("span");

        if (transaktion.type === "indtægt") {

            type.textContent = "Indtægt";
            type.className = "postering-indtaegt";

        } else {

            type.textContent = "Udgift";
            type.className = "postering-udgift";
        }

        // Viser posteringens beløb

        const beloeb = document.createElement("span");

        beloeb.textContent =
            (transaktion.type === "indtægt" ? "+" : "-") +
            Number(transaktion.beloeb).toLocaleString("da-DK") +
            " kr.";

        beloeb.className = type.className;

        // Opretter en Fjern-knap

        const fjernKnap = document.createElement("button");

        fjernKnap.textContent = "Fjern";

        fjernKnap.addEventListener("click", function () {

            fjernTransaktion(transaktion.id);
        });

        // Tilføjer oplysningerne til posteringen

        li.appendChild(kategori);
        li.appendChild(type);
        li.appendChild(beloeb);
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

    if (!fjernet) {
        return;
    }

    // Kontrollerer om opsparingsmålet stadig eksisterer

    if (fjernet.opsparingspostering) {

        let maalFindes = hentOpsparingsmaal().some(function (maal) {
            return maal.id === fjernet.maalId;
        });

        if (maalFindes) {
            alert("Opsparingsposteringer ændres på siden Opsparing.");
            return;
        }

        // Bekræfter sletning af posteringen

        if (!confirm("Vil du slette posteringen fra dit budget?")) {
            return;
        }

        // Fjerner den tilhørende budgetkategori

        budgetKategorier = budgetKategorier.filter(function (kategori) {
            return kategori.id !== fjernet.kategoriId;
        });

        localStorage.setItem(
            "budgetKategorier",
            JSON.stringify(budgetKategorier)
        );
    }

    // Retter den tidligere opsparingsfunktion

    if (fjernet.type === "opsparing") {

        if (fjernet.kategori === "Indsat på opsparing") {
            opsparet = Math.max(0, opsparet - fjernet.beloeb);
        } else {
            opsparet = opsparet + fjernet.beloeb;
        }
    }

    // Fjerner transaktionen

    transaktioner = transaktioner.filter(function (transaktion) {
        return transaktion.id !== id;
    });

    localStorage.setItem(
        "transaktioner",
        JSON.stringify(transaktioner)
    );

    // Opdaterer visningen

    renderBudget();
    renderUdgiftsdiagram();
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

rydOpISlettedeOpsparinger();

renderBudget();
renderTransaktioner();
renderOpsparing();


// 9. UDGIFTSFORDELING

// 9. UDGIFTSFORDELING

// 9.1 Samler udgifter efter kategori

function samlUdgiftskategorier(budget) {

    let samledeKategorier = [];

    for (const kategori of budget) {

        // Spring indtægter og automatiske opsparingsposteringer over

        if (
            kategori.type !== "udgift" ||
            kategori.opsparingspostering
        ) {
            continue;
        }

        // Finder kategorier med samme navn

        let navn = kategori.navn.trim();

        let eksisterendeKategori = samledeKategorier.find(
            function (element) {

                return element.navn.toLowerCase() ===
                    navn.toLowerCase();
            }
        );

        if (eksisterendeKategori) {

            eksisterendeKategori.planlagtBeloeb +=
                Number(kategori.planlagtBeloeb);

            eksisterendeKategori.faktiskBeloeb +=
                Number(kategori.faktiskBeloeb);

        } else {

            samledeKategorier.push({

                navn: navn.charAt(0).toUpperCase() + navn.slice(1),

                planlagtBeloeb:
                    Number(kategori.planlagtBeloeb),

                faktiskBeloeb:
                    Number(kategori.faktiskBeloeb)
            });
        }
    }

    // Henter nettoopsparingen fra den fælles beregning

    let budgettal = beregnBudgettal(budget);

    let nettoOpsparing = Math.max(0, budgettal.nettoOpsparing);

    // Tilføjer opsparing, hvis der er indsat flere penge end hævet

    if (nettoOpsparing > 0) {

        let opsparing = samledeKategorier.find(function (kategori) {

            return kategori.navn.toLowerCase() === "opsparing";
        });

        if (opsparing) {

            opsparing.faktiskBeloeb += nettoOpsparing;

        } else {

            samledeKategorier.push({

                navn: "Opsparing",
                planlagtBeloeb: 0,
                faktiskBeloeb: nettoOpsparing
            });
        }
    }

    return samledeKategorier;
}


// 9.2 Beregner udgiftsfordelingen på Overblik

function beregnUdgiftsfordeling() {

    let kategorier = Object.create(null);

    let budget = hentAktueltBudget();

    let udgiftskategorier = samlUdgiftskategorier(budget);

    for (const kategori of udgiftskategorier) {

        if (kategori.faktiskBeloeb > 0) {

            kategorier[kategori.navn] =
                kategori.faktiskBeloeb;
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

    let diagramTotal = Object.values(kategorier).reduce(
    (sum, beloeb) => sum + beloeb, 0
);

    // Farver til diagrammet

    let farver = [
        "#879b83",
        "#243628",
        "#bca683",
        "#d8dfd3",
        "#a8735b",
        "#60776f",
        "#d5c29d",
        "#78654e",
        "#a4ad79",
        "#a88e99"
    ];

    // Fjerner det tidligere diagram
    if (udgiftsChart) {
        udgiftsChart.destroy();
        udgiftsChart = null;
    }

    kategoriListe.innerHTML = "";

    // Hvis der ikke er registreret udgifter
    if (diagramTotal === 0) {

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
        
        let procent = (kategorier[kategori] / diagramTotal) * 100;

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

if (document.querySelector(".mitbudget")) {

    // 11.1 Finder HTML-elementerne

    const budgetMaaned = document.getElementById("budgetMaaned");
    const kategoriType = document.getElementById("kategoriType");
    const kategoriNavn = document.getElementById("kategoriNavn");
    const planlagtBeloeb = document.getElementById("planlagtBeloeb");
    const faktiskBeloeb = document.getElementById("faktiskBeloeb");
    const tilfoejKategoriKnap = document.getElementById("tilfoejKategori");
    const kategoriListe = document.getElementById("kategoriListe");


    // 11.2 Finder den aktuelle måned

    let dato = new Date();

    let aar = dato.getFullYear();
    let maaned = String(dato.getMonth() + 1).padStart(2, "0");

    budgetMaaned.value = aar + "-" + maaned;

    // Tilføjer måned til tidligere gemte kategorier

    for (const kategori of budgetKategorier) {

        if (!kategori.maaned) {
            kategori.maaned = budgetMaaned.value;
        }
    }

    localStorage.setItem(
        "budgetKategorier",
        JSON.stringify(budgetKategorier)
    );


    // 11.3 Synkroniserer en budgetkategori med transaktionerne

    function synkroniserKategoriTransaktion(kategori) {

        const eksisterendeTransaktion = transaktioner.find(function (transaktion) {
            return transaktion.kategoriId === kategori.id;
        });

        if (kategori.faktiskBeloeb > 0) {

            if (eksisterendeTransaktion) {

                eksisterendeTransaktion.beloeb = kategori.faktiskBeloeb;
                eksisterendeTransaktion.type = kategori.type;
                eksisterendeTransaktion.kategori = kategori.navn;

            } else {

                transaktioner.push({
                    id: Date.now(),
                    kategoriId: kategori.id,
                    beloeb: kategori.faktiskBeloeb,
                    type: kategori.type,
                    kategori: kategori.navn
                });
            }

        } else if (eksisterendeTransaktion) {

            transaktioner = transaktioner.filter(function (transaktion) {
                return transaktion.kategoriId !== kategori.id;
            });
        }

        localStorage.setItem(
            "transaktioner",
            JSON.stringify(transaktioner)
        );

        renderBudget();
        renderTransaktioner();
        renderUdgiftsdiagram();
    }


    // 11.4 Finder kategorier for den valgte måned

    function maanedensKategorier() {

        return budgetKategorier.filter(function (kategori) {

            return kategori.maaned === budgetMaaned.value;
        });
    }


    // 11.5 Viser kategorierne i tabellen

    function renderKategorier() {

        kategoriListe.innerHTML = "";

        let kategorier = maanedensKategorier();

        for (const kategori of kategorier) {

            let raekke = document.createElement("tr");

            // Kategoriens navn

            let navn = document.createElement("td");

            let navnContainer = document.createElement("div");
            navnContainer.className = "kategori-navn";

            let navnTekst = document.createElement("span");
            navnTekst.textContent = kategori.navn;


            // Opretter en sletknap

            let sletKnap = document.createElement("button");

            sletKnap.type = "button";
            sletKnap.className = "slet-kategori";
            sletKnap.textContent = "×";
            sletKnap.title = "Slet " + kategori.navn;

            sletKnap.setAttribute(
                "aria-label",
                "Slet " + kategori.navn
            );

            sletKnap.addEventListener("click", function () {

                sletKategori(kategori.id);
            });

            // Samler kategorinavn og sletknap

            navnContainer.appendChild(navnTekst);

            // Undersøger om opsparingsmålet stadig eksisterer
            
            let aktivtOpsparingsmaal = hentOpsparingsmaal().some(function (maal) {
                return maal.id === kategori.maalId;
            });
            
            // Viser sletknappen, hvis opsparingsmålet ikke længere findes
            if (!kategori.opsparingspostering || !aktivtOpsparingsmaal) {
                navnContainer.appendChild(sletKnap);
}

            navn.appendChild(navnContainer);
            // Viser om kategorien er en indtægt eller udgift

            let type = document.createElement("td");

            if (kategori.type === "indtægt") {

                type.textContent = "Indtægt";
                type.className = "kategori-indtaegt";

            } else if (kategori.type === "udgift") {

                type.textContent = "Udgift";
                type.className = "kategori-udgift";

            } else {

                type.textContent = "Ukendt";
            }

            // Planlagt beløb

            let planlagt = document.createElement("td");

            planlagt.textContent =
                kategori.planlagtBeloeb.toLocaleString("da-DK") + " kr.";


            // Faktisk beløb

            let faktisk = document.createElement("td");

            faktisk.textContent =
                kategori.faktiskBeloeb.toLocaleString("da-DK") + " kr.";


            // Rød tekst hvis en udgift overstiger budgettet

            if (
                kategori.type === "udgift" &&
                kategori.faktiskBeloeb > kategori.planlagtBeloeb
            ) {
                faktisk.classList.add("over-budget");
            }


            // Tilføjer de fire kolonner til rækken

            raekke.appendChild(navn);
            raekke.appendChild(type);
            raekke.appendChild(planlagt);
            raekke.appendChild(faktisk);
            kategoriListe.appendChild(raekke);
        }

        renderBudgetkort();
    }


    // 11.6 Beregner budgetkortene

  // 11.6 Beregner budgetkortene
  
    function renderBudgetkort() {

    // Henter kategorierne for den valgte måned

    let kategorier = maanedensKategorier();

    // Bruger den fælles beregningsfunktion

    let budgettal = beregnBudgettal(kategorier);

    // Opdaterer indtægter

    document.getElementById("samletIndtaegt").textContent =
        budgettal.faktiskeIndtaegter.toLocaleString("da-DK");

    // Opdaterer udgifter

    document.getElementById("samletUdgift").textContent =
        budgettal.faktiskeUdgifter.toLocaleString("da-DK");

    // Opdaterer planlagt rådighed

    document.getElementById("planlagtRaadighed").textContent =
        budgettal.planlagtRaadighed.toLocaleString("da-DK");

    // Opdaterer faktisk rådighed

    document.getElementById("faktiskRaadighed").textContent =
        budgettal.faktiskRaadighed.toLocaleString("da-DK");
}
    // 11.7 Tilføjer en ny kategori

    tilfoejKategoriKnap.addEventListener("click", function () {

        let type = kategoriType.value;
        let navn = kategoriNavn.value.trim();

        let planlagt = Number(planlagtBeloeb.value);
        let faktisk = Number(faktiskBeloeb.value);

        // Kontrollerer brugerens oplysninger

        if (
            navn === "" ||
            !budgetMaaned.value ||
            !Number.isFinite(planlagt) ||
            !Number.isFinite(faktisk) ||
            !planlagtBeloeb.checkValidity() ||
            !faktiskBeloeb.checkValidity() ||
            planlagt < 0 ||
            faktisk < 0
        ) {

            alert("Udfyld kategorinavn og gyldige beløb.");
            return;
        }

        // Opretter et objekt med kategoriens oplysninger

        let kategori = {

            id: Date.now(),
            type: type,
            navn: navn,
            planlagtBeloeb: planlagt,
            faktiskBeloeb: faktisk,
            maaned: budgetMaaned.value
        };

        // Tilføjer kategorien til arrayet

        budgetKategorier.push(kategori);

        // Gemmer kategorierne i browseren

        localStorage.setItem(
            "budgetKategorier",
            JSON.stringify(budgetKategorier)
        );

        renderKategorier();

        // Nulstiller inputfelterne

        kategoriNavn.value = "";
        planlagtBeloeb.value = "";
        faktiskBeloeb.value = "";
    });


    // 11.8 Sletter en kategori

    function sletKategori(id) {

        const kategori = budgetKategorier.find(k => k.id === id);

        if (kategori && kategori.opsparingspostering) {

            alert("Opsparingsposteringer ændres på siden Opsparing.");
            return;
        }

        // Spørger brugeren inden sletning

        if (!confirm("Vil du slette denne kategori?")) {
            return;
        }

        // Beholder alle andre kategorier

        budgetKategorier = budgetKategorier.filter(function (kategori) {

            return kategori.id !== id;
        });

        // Gemmer den opdaterede liste

        localStorage.setItem(
            "budgetKategorier",
            JSON.stringify(budgetKategorier)
        );

        // Opdaterer tabellen og budgetkortene

        renderKategorier();
    }


    // 11.9 Opdaterer budgettet ved skift af måned

    budgetMaaned.addEventListener("change", function () {

        renderKategorier();
    });


    // 11.10 Viser budgettet ved sidens start

    renderKategorier();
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

// 13. MÅNEDSOVERSIGT

if (document.querySelector(".maanedsoversigt")) {

    // 13.1 Finder HTML-elementerne

    const oversigtMaaned = document.getElementById("oversigtMaaned");
    const maanedsdiagram = document.getElementById("maanedsdiagram");
    const maanedSamletUdgift = document.getElementById("maanedSamletUdgift");
    const maanedDiagramKategorier = document.getElementById("maanedDiagramKategorier");
    const budgetSammenligning = document.getElementById("budgetSammenligning");


    // 13.2 Finder den aktuelle måned

    let dato = new Date();

    let aar = dato.getFullYear();
    let maaned = String(dato.getMonth() + 1).padStart(2, "0");

    oversigtMaaned.value = aar + "-" + maaned;


    // 13.3 Diagrammets farver

    let farver = [
        "#879b83",
        "#243628",
        "#bca683",
        "#d8dfd3",
        "#a8735b",
        "#60776f",
        "#d5c29d",
        "#78654e",
        "#a4ad79",
        "#a88e99"
    ];

    let maanedsChart = null;


// 13.4 Henter og samler månedens udgifter fra Mit budget

function hentMaanedensUdgifter() {

    let kategorier =
        JSON.parse(localStorage.getItem("budgetKategorier")) || [];

    // Finder den valgte måneds kategorier

    let maanedensKategorier = kategorier.filter(function (kategori) {

        return kategori.maaned === oversigtMaaned.value;
    });

    // Bruger den fælles funktion til udgiftsfordeling

    return samlUdgiftskategorier(maanedensKategorier);
}
    // 13.5 Formaterer beløb

    function formaterMaanedsBeloeb(beloeb) {

        return beloeb.toLocaleString("da-DK") + " kr.";
    }


    // 13.6 Viser udgiftsfordelingen

    function renderMaanedsdiagram() {

        let udgifter = hentMaanedensUdgifter();

        // Medregner kun faktiske udgifter over 0 kr.

        let diagramUdgifter = udgifter.filter(function (kategori) {

            return kategori.faktiskBeloeb > 0;
        });

        let samletUdgift = 0;

        for (const kategori of diagramUdgifter) {

            samletUdgift += Number(kategori.faktiskBeloeb);
        }

        // Viser det samlede beløb i diagrammets midte

        maanedSamletUdgift.textContent =
            formaterMaanedsBeloeb(samletUdgift);


        // Fjerner det tidligere diagram

        if (maanedsChart) {

            maanedsChart.destroy();
            maanedsChart = null;
        }

        maanedDiagramKategorier.innerHTML = "";


        // Hvis måneden ikke indeholder udgifter

        if (diagramUdgifter.length === 0) {

            maanedDiagramKategorier.textContent =
                "Du har endnu ingen faktiske udgifter i denne måned.";

            return;
        }


        // Opretter arrays med navne, beløb og farver

        let navne = diagramUdgifter.map(function (kategori) {

            return kategori.navn;
        });

        let beloeb = diagramUdgifter.map(function (kategori) {

            return Number(kategori.faktiskBeloeb);
        });

        let diagramFarver = diagramUdgifter.map(function (kategori, index) {

            return farver[index % farver.length];
        });


        // Opretter doughnut-diagrammet

        if (typeof Chart !== "undefined") {

            maanedsChart = new Chart(maanedsdiagram, {

                type: "doughnut",

                data: {

                    labels: navne,

                    datasets: [{

                        data: beloeb,
                        backgroundColor: diagramFarver,
                        borderColor: "#ffffff",
                        borderWidth: 2

                    }]
                },

                options: {

                    responsive: true,
                    maintainAspectRatio: false,
                    cutout: "70%",

                    plugins: {

                        legend: {
                            display: false
                        },

                        tooltip: {

                            callbacks: {

                                label: function (context) {

                                    return context.label + ": " +
                                        formaterMaanedsBeloeb(context.raw);
                                }
                            }
                        }
                    }
                }
            });
        }


        // Opretter kategorioversigten under diagrammet

        for (let i = 0; i < diagramUdgifter.length; i++) {

            let kategori = diagramUdgifter[i];

            let procent = Math.round(
                kategori.faktiskBeloeb / samletUdgift * 100
            );

            let raekke = document.createElement("div");
            raekke.className = "diagram-raekke";


            // Kategoriens farve

            let farve = document.createElement("span");
            farve.className = "kategori-farve";
            farve.style.backgroundColor = diagramFarver[i];


            // Kategoriens navn

            let navn = document.createElement("span");
            navn.textContent = kategori.navn;


            // Kategoriens beløb og procent

            let kategoriBeloeb = document.createElement("span");
            kategoriBeloeb.className = "kategori-beloeb";

            kategoriBeloeb.textContent =
                formaterMaanedsBeloeb(Number(kategori.faktiskBeloeb)) +
                " (" + procent + "%)";


            // Samler rækken

            raekke.appendChild(farve);
            raekke.appendChild(navn);
            raekke.appendChild(kategoriBeloeb);

            maanedDiagramKategorier.appendChild(raekke);
        }
    }


    // 13.7 Sammenligner planlagte og faktiske udgifter

    function renderBudgetSammenligning() {

        let udgifter = hentMaanedensUdgifter();

        budgetSammenligning.innerHTML = "";


        // Hvis der ikke er registreret udgifter

        if (udgifter.length === 0) {

            budgetSammenligning.textContent =
                "Du har endnu ingen udgiftskategorier i denne måned.";

            return;
        }


        // Gennemgår månedens udgifter

        for (const kategori of udgifter) {

            let planlagt = Number(kategori.planlagtBeloeb);
            let faktisk = Number(kategori.faktiskBeloeb);

            let forskel = faktisk - planlagt;

            let procent = 0;


            // Beregner hvor meget af budgettet der er brugt

            if (planlagt > 0) {

                procent = faktisk / planlagt * 100;

            } else if (faktisk > 0) {

                procent = 100;
            }


            // Opretter kategoriens container

            let container = document.createElement("div");
            container.className = "sammenligning-kategori";


            // Opretter rækken med navn og beløb

            let info = document.createElement("div");
            info.className = "sammenligning-info";


            let navn = document.createElement("span");
            navn.className = "sammenligning-navn";
            navn.textContent = kategori.navn;


            let beloeb = document.createElement("span");
            beloeb.className = "sammenligning-beloeb";

            beloeb.textContent =
                faktisk.toLocaleString("da-DK") + " / " +
                planlagt.toLocaleString("da-DK") + " kr.";


            info.appendChild(navn);
            info.appendChild(beloeb);


            // Opretter budgetbjælken

            let bjaelke = document.createElement("div");
            bjaelke.className = "budgetbjaelke";


            let fyld = document.createElement("div");
            fyld.className = "budgetbjaelke-fyld";

            fyld.style.width = Math.min(procent, 100) + "%";


            // Gør bjælken rød ved overskredet budget

            if (faktisk > planlagt) {

                fyld.classList.add("overskredet");
            }


            bjaelke.appendChild(fyld);

            container.appendChild(info);
            container.appendChild(bjaelke);


            // Viser en advarsel ved overskredet budget

            if (faktisk > planlagt) {

                let advarsel = document.createElement("p");
                advarsel.className = "budget-advarsel";

                advarsel.textContent =
                    "Budget overskredet med " +
                    formaterMaanedsBeloeb(forskel);

                container.appendChild(advarsel);
            }


            budgetSammenligning.appendChild(container);
        }
    }


    // 13.8 Opdaterer hele månedsoversigten

    function renderMaanedsoversigt() {

        renderMaanedsdiagram();
        renderBudgetSammenligning();
    }


    // 13.9 Opdaterer ved skift af måned

    oversigtMaaned.addEventListener("change", function () {

        renderMaanedsoversigt();
    });


    // 13.10 Viser månedsoversigten ved sidens start

    renderMaanedsoversigt();
}

// 14. OPSPARING

// 14.1 Fælles funktioner til opsparingsdata

function hentOpsparingsmaal() {

    return JSON.parse(localStorage.getItem("opsparingsmaalListe")) || [];
}


function hentSamletNyOpsparing() {

    return hentOpsparingsmaal().reduce(
        (sum, maal) => sum + Number(maal.opsparet), 0
    );
}

// Fjerner posteringer fra slettede opsparingsmål

function rydOpISlettedeOpsparinger() {

    let aktiveMaal = hentOpsparingsmaal();

    // Fjerner gamle opsparingsposteringer

    transaktioner = transaktioner.filter(function (transaktion) {

        if (!transaktion.opsparingspostering) {
            return true;
        }

        return aktiveMaal.some(function (maal) {
            return maal.id === transaktion.maalId;
        });
    });

    // Fjerner gamle opsparingskategorier

    budgetKategorier = budgetKategorier.filter(function (kategori) {

        if (!kategori.opsparingspostering) {
            return true;
        }

        return aktiveMaal.some(function (maal) {
            return maal.id === kategori.maalId;
        });
    });

    // Gemmer de opdaterede data

    localStorage.setItem(
        "transaktioner",
        JSON.stringify(transaktioner)
    );

    localStorage.setItem(
        "budgetKategorier",
        JSON.stringify(budgetKategorier)
    );
}


// 14.2 Registrerer en overførsel i den aktuelle måned

function registrerOpsparing(maal, beloeb, type) {

    let dato = new Date();

    let maaned = dato.getFullYear() + "-" +
        String(dato.getMonth() + 1).padStart(2, "0");

    let id = Date.now();

    let navn = type === "udgift" ? "Opsparing" : "Hævet opsparing";


    // Opretter en automatisk budgetkategori

    let kategori = {

        id: id,
        navn: navn,
        type: type,
        planlagtBeloeb: 0,
        faktiskBeloeb: beloeb,
        maaned: maaned,
        opsparingspostering: true,
        maalId: maal.id

    };


    // Tilføjer kategorien til Mit budget

    budgetKategorier.push(kategori);


    // Opretter en postering

    transaktioner.push({

        id: id,
        kategoriId: id,
        kategori: navn,
        type: type,
        beloeb: beloeb,
        maaned: maaned,
        opsparingspostering: true,
        maalId: maal.id

    });


    // Gemmer kategorier og posteringer i localStorage

    localStorage.setItem(
        "budgetKategorier",
        JSON.stringify(budgetKategorier)
    );

    localStorage.setItem(
        "transaktioner",
        JSON.stringify(transaktioner)
    );
}


// 14.3 Funktioner på opsparingssiden

if (document.querySelector(".dashboard.opsparing")) {

    // Henter eksisterende opsparingsmål

    let maalene = hentOpsparingsmaal();


    // Finder HTML-elementerne

    const maalNavn = document.getElementById("maalNavn");
    const maalBeloeb = document.getElementById("maalBeloeb");
    const maalListe = document.getElementById("opsparingsmaalListe");
    const samletOpsparing = document.getElementById("samletOpsparing");


    // Gemmer og opdaterer opsparingsmålene

    function gemOgVis() {

        localStorage.setItem(
            "opsparingsmaalListe",
            JSON.stringify(maalene)
        );

        renderOpsparingsmaal();
    }


    // Opretter et nyt opsparingsmål

    document.getElementById("opretOpsparingsmaal")
        .addEventListener("click", function () {

            let navn = maalNavn.value.trim();
            let beloeb = Number(maalBeloeb.value);


            // Kontrollerer brugerens input

            if (
                !navn ||
                !Number.isFinite(beloeb) ||
                beloeb <= 0 ||
                !maalBeloeb.checkValidity()
            ) {

                alert("Indtast et navn og et gyldigt målbeløb.");
                return;
            }


            // Tilføjer det nye mål til arrayet

            maalene.push({

                id: Date.now(),
                navn: navn,
                maal: beloeb,
                opsparet: 0

            });


            // Nulstiller inputfelterne

            maalNavn.value = "";
            maalBeloeb.value = "";

            gemOgVis();
        });


// 14.4 Indsætter eller hæver penge

function flytPenge(maal, input, type) {

    let beloeb = Number(input.value);


    // Kontrollerer at beløbet er gyldigt

    if (
        !Number.isFinite(beloeb) ||
        beloeb <= 0 ||
        !input.checkValidity()
    ) {

        alert("Indtast et gyldigt beløb.");
        return;
    }


    // Kontrollerer at brugeren ikke hæver for meget

    if (type === "indtægt" && beloeb > maal.opsparet) {

        alert("Du kan ikke hæve mere end du har sparet op.");
        return;
    }


    // Kontrollerer at brugeren har nok penge til rådighed

    if (type === "udgift") {

        let budget = hentAktueltBudget();

        let budgettal = beregnBudgettal(budget);

        let tilRaadighed = budgettal.faktiskRaadighed;

        if (beloeb > tilRaadighed) {

            alert(
                "Du har ikke nok penge til rådighed. " +
                "Du kan maksimalt indsætte " +
                Math.max(0, tilRaadighed).toLocaleString("da-DK") +
                " kr."
            );

            return;
        }
    }


    // Indsætter eller hæver beløbet

    if (type === "udgift") {

        maal.opsparet =
            Math.round((maal.opsparet + beloeb) * 100) / 100;

    } else {

        maal.opsparet =
            Math.round((maal.opsparet - beloeb) * 100) / 100;
    }


    // Registrerer overførslen i budgettet

    registrerOpsparing(maal, beloeb, type);


    // Gemmer og opdaterer opsparingen

    gemOgVis();
}

   // 14.5 Sletter et opsparingsmål og tilhørende posteringer

function sletMaal(maal) {

    // Spørger brugeren inden sletning

    if (!confirm("Vil du slette opsparingsmålet og alle tilhørende posteringer?")) {
        return;
    }

    // Fjerner målets posteringer

    transaktioner = transaktioner.filter(function (transaktion) {

        return !(
            transaktion.opsparingspostering &&
            transaktion.maalId === maal.id
        );
    });

    // Fjerner målets budgetkategorier

    budgetKategorier = budgetKategorier.filter(function (kategori) {

        return !(
            kategori.opsparingspostering &&
            kategori.maalId === maal.id
        );
    });

    // Fjerner selve opsparingsmålet

    maalene = maalene.filter(function (element) {

        return element.id !== maal.id;
    });

    // Gemmer de opdaterede posteringer

    localStorage.setItem(
        "transaktioner",
        JSON.stringify(transaktioner)
    );

    // Gemmer de opdaterede budgetkategorier

    localStorage.setItem(
        "budgetKategorier",
        JSON.stringify(budgetKategorier)
    );

    // Gemmer og viser opsparingsmålene

    gemOgVis();

    // Opdaterer budget og diagrammer

    renderBudget();
    renderTransaktioner();
    renderUdgiftsdiagram();
    renderOpsparingsoverblik();
}


    // 14.6 Viser opsparingskortene

    function renderOpsparingsmaal() {

        maalListe.innerHTML = "";


        // Gennemgår alle opsparingsmål

        for (const maal of maalene) {


            // Beregner hvor stor en del af målet der er nået

            let procent = maal.opsparet / maal.maal * 100;


            // Opretter et opsparingskort

            let kort = document.createElement("section");

            kort.className = "opsparingskort";


            // Opretter kortets HTML-indhold

            kort.innerHTML = `

                <h2></h2>

                <p class="opsparingsbeloeb">
                    ${maal.opsparet.toLocaleString("da-DK")} kr.
                    af ${maal.maal.toLocaleString("da-DK")} kr.
                </p>

                <p class="opsparingsprocent">
                    ${Math.round(procent)}% af målet
                </p>

                <div class="opsparings-progress">

                    <div class="opsparings-progress-fyld"
                         style="width: ${Math.min(procent, 100)}%">
                    </div>

                </div>

                <div class="opsparing-felt">

                    <label for="beloeb-${maal.id}">
                        Beløb
                    </label>

                    <input
                        id="beloeb-${maal.id}"
                        type="number"
                        min="0.01"
                        step="0.01"
                        placeholder="0 kr."
                    >

                </div>

                <button type="button" class="indsaet-maal">
                    Tilføj opsparing
                </button>

                <button type="button" class="haev-maal">
                    Fjern opsparing
                </button>

                <button type="button" class="slet-maal">
                    Slet opsparingsmål
                </button>

            `;


            // Viser opsparingsmålets navn

            kort.querySelector("h2").textContent = maal.navn;


            // Finder inputfeltet

            let input = kort.querySelector("input");


            // Event til Tilføj opsparing

            kort.querySelector(".indsaet-maal")
                .addEventListener("click", function () {

                    flytPenge(maal, input, "udgift");
                });


            // Event til Fjern opsparing

            kort.querySelector(".haev-maal")
                .addEventListener("click", function () {

                    flytPenge(maal, input, "indtægt");
                });


            // Event til Slet opsparingsmål

            kort.querySelector(".slet-maal")
                .addEventListener("click", function () {

                    sletMaal(maal);
                });


            // Tilføjer kortet til listen

            maalListe.appendChild(kort);
        }


        // Opdaterer den samlede opsparing

        samletOpsparing.textContent =
            hentSamletNyOpsparing().toLocaleString("da-DK");
    }


    // 14.7 Viser opsparingsmålene ved sidens start

    renderOpsparingsmaal();
}

// 15. VISER OPSPARINGSMÅL PÅ OVERBLIK

function renderOpsparingsoverblik() {

    // Finder containeren til opsparingsmålene

    let boks = document.getElementById("opsparingsoversigt");


    // Stopper funktionen, hvis containeren ikke findes

    if (!boks) {
        return;
    }


    // Nulstiller containerens indhold

    boks.innerHTML = "";


    // Henter de gemte opsparingsmål

    let maalene = hentOpsparingsmaal();


    // Hvis der ikke findes nogen opsparingsmål

    if (maalene.length === 0) {

        boks.innerHTML = "<p>Du har endnu ingen opsparingsmål.</p>";

        return;
    }


    // Gennemgår alle opsparingsmål

    for (const maal of maalene) {

        // Opretter en container til målet

        let kort = document.createElement("div");

        kort.className = "overblik-opsparingsmaal";


        // Beregner procentdelen af opsparingsmålet

        let procent = maal.opsparet / maal.maal * 100;


        // Beregner det resterende beløb

        let resterende = Math.max(0, maal.maal - maal.opsparet);


        // Opretter indholdet

        kort.innerHTML = `

            <h3></h3>

            <p>
                ${maal.opsparet.toLocaleString("da-DK")} kr.
                af ${maal.maal.toLocaleString("da-DK")} kr.
            </p>

            <div class="opsparings-progress">

                <div class="opsparings-progress-fyld"
                     style="width: ${Math.min(procent, 100)}%">
                </div>

            </div>

            <p>
                ${Math.round(procent)}% af målet
            </p>

            <p>
                Mangler ${resterende.toLocaleString("da-DK")} kr.
            </p>

        `;


        // Viser opsparingsmålets navn

        kort.querySelector("h3").textContent = maal.navn;


        // Tilføjer målet til opsparingsoversigten

        boks.appendChild(kort);
    }
}


// 15.1 Viser opsparingsmålene ved sidens start

renderOpsparingsoverblik();

// 16. Login

// Finder alle login-elementer på siden
const loginKnapper = document.querySelectorAll(".loginKnap");
const loginPopups = document.querySelectorAll(".loginPopup");
const lukPopupKnapper = document.querySelectorAll(".lukPopup");

// Åbner popupen
loginKnapper.forEach(function(knap) {
    knap.addEventListener("click", function() {
        loginPopups.forEach(function(popup) {
            popup.style.display = "block";
        });
    });
});

// Lukker popupen
lukPopupKnapper.forEach(function(knap) {
    knap.addEventListener("click", function() {
        const popup = knap.closest(".loginPopup");
        popup.style.display = "none";
    });
});

// Lukker ved klik udenfor
window.addEventListener("click", function(event) {
    loginPopups.forEach(function(popup) {
        if (event.target === popup) {
            popup.style.display = "none";
        }
    });
});