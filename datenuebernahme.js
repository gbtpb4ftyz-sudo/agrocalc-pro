
(function () {

  "use strict";

  const KEY = "agrocalc_records_v1";

  function init() {

    const page = location.pathname.split("/").pop();

    if (page !== "verrechnung.html") return;

    const main = document.querySelector("main");

    if (!main) return;

    let records = [];

    try {

      records = JSON.parse(
        localStorage.getItem(KEY) || "[]"
      );

      records = records.filter(record =>
        record.type === "maschinen"
        && record.data
        && record.summary
        && Number.isFinite(record.summary.hourCost)
      );

    } catch (error) {

      records = [];
    }

    const card = document.createElement("div");

    card.className = "card";

    const heading = document.createElement("h2");

    heading.textContent = "Gespeicherte Maschine übernehmen";

    card.appendChild(heading);

    const select = document.createElement("select");

    select.style.cssText =
      "width:100%;padding:14px;"
      + "background:#101914;color:white;"
      + "border:1px solid #405647;"
      + "border-radius:10px;font-size:16px;";

    const placeholder = document.createElement("option");

    placeholder.value = "";

    placeholder.textContent = records.length
      ? "Maschine auswählen"
      : "Keine Maschinen gespeichert";

    select.appendChild(placeholder);

    records.forEach(record => {

      const option = document.createElement("option");

      option.value = record.id;

      option.textContent = record.name;

      select.appendChild(option);

    });

    card.appendChild(select);

    const preview = document.createElement("p");

    preview.style.cssText =
      "color:#aab9af;line-height:1.8;"
      + "white-space:pre-line;";

    card.appendChild(preview);

    const status = document.createElement("p");

    status.style.color = "#a4d65e";

    card.appendChild(status);

    const button = document.createElement("button");

    button.type = "button";

    button.textContent = "Daten übernehmen";

    button.disabled = true;

    button.style.opacity = "0.5";

    card.appendChild(button);

    function selectedRecord() {

      return records.find(record =>
        record.id === select.value
      );
    }

    function getValues(record) {

      const driver = Number(record.data.driver);

      const machine =
        Number(record.summary.hourCost) - driver;

      const hours = Number(record.data.hours);

      if (!Number.isFinite(machine)
          || !Number.isFinite(driver)
          || !Number.isFinite(hours)
          || machine < 0
          || driver < 0
          || hours <= 0) {

        return null;
      }

      return {
        machine: machine,
        driver: driver,
        hours: hours
      };
    }

    function euro(value) {

      return value.toLocaleString("de-DE", {
        style: "currency",
        currency: "EUR"
      });
    }

    select.addEventListener("change", () => {

      const record = selectedRecord();

      status.textContent = "";

      const values = record
        ? getValues(record)
        : null;

      button.disabled = !values;

      button.style.opacity = values ? "1" : "0.5";

      if (!values) {

        preview.textContent = "";

        return;
      }

      preview.textContent =
        "Maschinenkosten: "
        + euro(values.machine) + " / h\n"
        + "Fahrerkosten: "
        + euro(values.driver) + " / h\n"
        + "Betriebsstunden: "
        + values.hours.toLocaleString("de-DE")
        + " h / Jahr";
    });

    function setField(id, value) {

      const field = document.getElementById(id);

      if (!field) return;

      field.value = value;
    }

    button.addEventListener("click", () => {

      const record = selectedRecord();

      if (!record) return;

      const values = getValues(record);

      if (!values) return;

      if (!confirm(
        "Maschinendaten übernehmen? "
        + "Die bisherigen Maschinen- und "
        + "Fahrerkosten werden ersetzt."
      )) return;

      setField("name", record.name);

      setField("machine",
        values.machine.toFixed(2));

      setField("driver",
        values.driver.toFixed(2));

      if (typeof window.calculate === "function") {

        window.calculate();
      }

      status.textContent =
        "✓ Daten übernommen: " + record.name;
    });

    const note = document.createElement("p");

    note.className = "note";

    note.textContent =
      "Die Maschinenkosten werden ohne Fahrer "
      + "übernommen. Die abrechenbaren Stunden "
      + "und die Auslastung bleiben unverändert.";

    card.appendChild(note);

    main.prepend(card);
  }

  if (document.readyState === "loading") {

    document.addEventListener(
      "DOMContentLoaded", init
    );

  } else {

    init();
  }

})();


(function () {

  "use strict";

  function init() {

    const page = location.pathname.split("/").pop();

    if (page !== "betriebsstunden.html") return;

    const main = document.querySelector("main");

    if (!main) return;

    let records = [];

    try {

      records = JSON.parse(
        localStorage.getItem("agrocalc_records_v1") || "[]"
      ).filter(record =>
        record.type === "maschinen"
        && record.data
        && record.summary
      );

    } catch (error) {

      records = [];
    }

    const card = document.createElement("div");

    card.className = "card";

    const heading = document.createElement("h2");

    heading.textContent = "Gespeicherte Maschine übernehmen";

    card.appendChild(heading);

    const select = document.createElement("select");

    select.style.cssText =
      "width:100%;padding:14px;"
      + "background:#101914;color:white;"
      + "border:1px solid #405647;"
      + "border-radius:10px;font-size:16px;";

    const placeholder = document.createElement("option");

    placeholder.value = "";

    placeholder.textContent = records.length
      ? "Maschine auswählen"
      : "Keine Maschinen gespeichert";

    select.appendChild(placeholder);

    records.forEach(record => {

      const option = document.createElement("option");

      option.value = record.id;

      option.textContent = record.name;

      select.appendChild(option);
    });

    card.appendChild(select);

    const preview = document.createElement("p");

    preview.style.cssText =
      "color:#aab9af;line-height:1.8;"
      + "white-space:pre-line;";

    card.appendChild(preview);

    const button = document.createElement("button");

    button.type = "button";

    button.textContent = "Maschinendaten übernehmen";

    button.disabled = true;

    button.style.opacity = "0.5";

    card.appendChild(button);

    const status = document.createElement("p");

    status.style.color = "#a4d65e";

    card.appendChild(status);

    const note = document.createElement("p");

    note.className = "note";

    note.textContent =
      "Die Kosten der Vergleichsalternative "
      + "bleiben unverändert.";

    card.appendChild(note);

    function selectedRecord() {

      return records.find(record =>
        record.id === select.value
      );
    }

    function euro(value) {

      return Number(value).toLocaleString("de-DE", {
        style: "currency",
        currency: "EUR"
      });
    }

    select.addEventListener("change", () => {

      const record = selectedRecord();

      status.textContent = "";

      button.disabled = !record;

      button.style.opacity = record ? "1" : "0.5";

      if (!record) {

        preview.textContent = "";

        return;
      }

      preview.textContent =
        "Kaufpreis: "
        + euro(record.data.price) + "\n"
        + "Restwert: "
        + euro(record.data.rest) + "\n"
        + "Nutzungsdauer: "
        + record.data.years + " Jahre\n"
        + "Betriebsstunden: "
        + record.data.hours + " h / Jahr\n"
        + "Gesamtkosten: "
        + euro(record.summary.hourCost) + " / h";
    });

    button.addEventListener("click", () => {

      const record = selectedRecord();

      if (!record) return;

      if (!confirm(
        "Gespeicherte Maschinendaten übernehmen?"
      )) return;

      const ids = [
        "price",
        "rest",
        "years",
        "hours",
        "interest",
        "insurance",
        "other",
        "diesel",
        "fuelprice",
        "repair",
        "wear",
        "driver"
      ];

      ids.forEach(id => {

        const field = document.getElementById(id);

        if (field
            && Object.prototype.hasOwnProperty.call(
              record.data, id
            )) {

          field.value = record.data[id];
        }
      });

      const name = document.getElementById("name");

      if (name) {

        name.value = record.name;
      }

      if (typeof window.calculate === "function") {

        window.calculate();
      }

      status.textContent =
        "✓ Daten übernommen: " + record.name;
    });

    main.prepend(card);
  }

  if (document.readyState === "loading") {

    document.addEventListener(
      "DOMContentLoaded", init
    );

  } else {

    init();
  }

})();

(function () {

  "use strict";

  function init() {

    const page = location.pathname.split("/").pop();

    if (page !== "investition.html") return;

    const main = document.querySelector("main");

    if (!main) return;

    let records = [];

    try {

      records = JSON.parse(
        localStorage.getItem("agrocalc_records_v1") || "[]"
      ).filter(record =>
        record.type === "maschinen"
        && record.data
        && record.summary
      );

    } catch (error) {

      records = [];
    }

    const card = document.createElement("div");

    card.className = "card";

    const heading = document.createElement("h2");

    heading.textContent = "Gespeicherte Maschine übernehmen";

    card.appendChild(heading);

    const select = document.createElement("select");

    select.style.cssText =
      "width:100%;padding:14px;"
      + "background:#101914;color:white;"
      + "border:1px solid #405647;"
      + "border-radius:10px;font-size:16px;";

    const placeholder = document.createElement("option");

    placeholder.value = "";

    placeholder.textContent = records.length
      ? "Maschine auswählen"
      : "Keine Maschinen gespeichert";

    select.appendChild(placeholder);

    records.forEach(record => {

      const option = document.createElement("option");

      option.value = record.id;

      option.textContent = record.name;

      select.appendChild(option);
    });

    card.appendChild(select);

    const preview = document.createElement("p");

    preview.style.cssText =
      "color:#aab9af;line-height:1.8;"
      + "white-space:pre-line;";

    card.appendChild(preview);

    const button = document.createElement("button");

    button.type = "button";

    button.textContent = "Investitionsdaten übernehmen";

    button.disabled = true;

    button.style.opacity = "0.5";

    card.appendChild(button);

    const status = document.createElement("p");

    status.style.color = "#a4d65e";

    card.appendChild(status);

    function selectedRecord() {

      return records.find(record =>
        record.id === select.value
      );
    }

    function getValues(record) {

      const d = record.data;

      const hours = Number(d.hours);

      const values = {

        price: Number(d.price),

        rest: Number(d.rest),

        years: Number(d.years),

        fuel: Number(d.diesel)
          * Number(d.fuelprice) * hours,

        maintenance: (
          Number(d.repair) + Number(d.wear)
        ) * hours,

        insurance: Number(d.insurance),

        other: Number(d.other)
      };

      if (!Object.values(values).every(value =>
        Number.isFinite(value) && value >= 0
      )) return null;

      if (hours <= 0
          || values.years <= 0
          || values.rest > values.price) {

        return null;
      }

      return values;
    }

    function euro(value) {

      return Number(value).toLocaleString("de-DE", {
        style: "currency",
        currency: "EUR"
      });
    }

    select.addEventListener("change", () => {

      const record = selectedRecord();

      const values = record
        ? getValues(record)
        : null;

      status.textContent = "";

      button.disabled = !values;

      button.style.opacity = values ? "1" : "0.5";

      if (!values) {

        preview.textContent = "";

        return;
      }

      preview.textContent =
        "Kaufpreis: "
        + euro(values.price) + "\n"
        + "Restwert: "
        + euro(values.rest) + "\n"
        + "Nutzungsdauer: "
        + values.years + " Jahre\n"
        + "Dieselkosten / Jahr: "
        + euro(values.fuel) + "\n"
        + "Wartung und Verschleiß / Jahr: "
        + euro(values.maintenance) + "\n"
        + "Versicherung / Jahr: "
        + euro(values.insurance) + "\n"
        + "Sonstige Fixkosten / Jahr: "
        + euro(values.other);
    });

    button.addEventListener("click", () => {

      const record = selectedRecord();

      if (!record) return;

      const values = getValues(record);

      if (!values) return;

      if (!confirm(
        "Anschaffungskosten und Betriebskosten "
        + "der gespeicherten Maschine übernehmen?"
      )) return;

      Object.entries(values).forEach(([id, value]) => {

        const field = document.getElementById(id);

        if (field) {

          field.value = Number(value.toFixed(2));
        }
      });

      const name = document.getElementById("name");

      if (name) {

        name.value = record.name;
      }

      if (typeof window.calculate === "function") {

        window.calculate();
      }

      status.textContent =
        "✓ Daten übernommen: " + record.name
        + ". Bitte Finanzierung und Personalkosten prüfen.";
    });

    const note = document.createElement("p");

    note.className = "note";

    note.textContent =
      "Finanzierung, Einnahmen, Einsparungen "
      + "und Personalkosten bleiben unverändert. "
      + "Die Betriebskosten werden anhand der "
      + "gespeicherten Jahresstunden berechnet.";

    card.appendChild(note);

    main.prepend(card);
  }

  if (document.readyState === "loading") {

    document.addEventListener(
      "DOMContentLoaded", init
    );

  } else {

    init();
  }

})();

(function () {

  "use strict";

  function init() {

    const page = location.pathname.split("/").pop();

    if (page !== "vergleich.html") return;

    const main = document.querySelector("main");

    if (!main) return;

    let records = [];

    try {

      records = JSON.parse(
        localStorage.getItem("agrocalc_records_v1") || "[]"
      ).filter(record =>
        record.type === "maschinen"
        && record.data
        && record.summary
      );

    } catch (error) {

      records = [];
    }

    const card = document.createElement("div");

    card.className = "card";

    const heading = document.createElement("h2");

    heading.textContent = "Gespeicherte Maschine übernehmen";

    card.appendChild(heading);

    function createSelect() {

      const select = document.createElement("select");

      select.style.cssText =
        "width:100%;padding:14px;"
        + "background:#101914;color:white;"
        + "border:1px solid #405647;"
        + "border-radius:10px;font-size:16px;";

      card.appendChild(select);

      return select;
    }

    function addOption(select, value, label) {

      const option = document.createElement("option");

      option.value = value;
      option.textContent = label;

      select.appendChild(option);
    }

    const machineLabel = document.createElement("label");

    machineLabel.textContent = "Gespeicherte Maschine";

    card.appendChild(machineLabel);

    const select = createSelect();

    addOption(select, "", records.length
      ? "Maschine auswählen"
      : "Keine Maschinen gespeichert");

    records.forEach(record => {

      addOption(select, record.id, record.name);
    });

    const targetLabel = document.createElement("label");

    targetLabel.textContent = "Übernehmen als";

    card.appendChild(targetLabel);

    const target = createSelect();

    addOption(target, "new", "Neumaschine");

    addOption(target, "used", "Gebrauchtmaschine");

    const preview = document.createElement("p");

    preview.style.cssText =
      "color:#aab9af;line-height:1.8;"
      + "white-space:pre-line;";

    card.appendChild(preview);

    const button = document.createElement("button");

    button.type = "button";

    button.textContent = "Vergleichsdaten übernehmen";

    button.disabled = true;

    button.style.opacity = "0.5";

    card.appendChild(button);

    const status = document.createElement("p");

    status.style.color = "#a4d65e";

    card.appendChild(status);

    function selectedRecord() {

      return records.find(record =>
        record.id === select.value
      );
    }

    function getValues(record) {

      const d = record.data;

      const values = {

        Price: Number(d.price),

        Rest: Number(d.rest),

        Diesel: Number(d.diesel),

        Repair: Number(d.repair)
          + Number(d.wear),

        Fixed: Number(d.insurance)
          + Number(d.other)
      };

      if (!Object.values(values).every(value =>
        Number.isFinite(value) && value >= 0
      )) return null;

      if (values.Rest > values.Price) return null;

      return values;
    }

    function euro(value) {

      return Number(value).toLocaleString("de-DE", {
        style: "currency",
        currency: "EUR"
      });
    }

    function updatePreview() {

      const record = selectedRecord();

      const values = record
        ? getValues(record)
        : null;

      status.textContent = "";

      button.disabled = !values;

      button.style.opacity = values ? "1" : "0.5";

      if (!values) {

        preview.textContent = "";

        return;
      }

      preview.textContent =
        "Kaufpreis: "
        + euro(values.Price) + "\n"
        + "Restwert: "
        + euro(values.Rest) + "\n"
        + "Dieselverbrauch: "
        + values.Diesel + " l / h\n"
        + "Reparatur und Verschleiß: "
        + euro(values.Repair) + " / h\n"
        + "Fixkosten: "
        + euro(values.Fixed) + " / Jahr\n"
        + "Gespeicherte Nutzungsdauer: "
        + record.data.years + " Jahre";
    }

    select.addEventListener("change", updatePreview);

    target.addEventListener("change", updatePreview);

    button.addEventListener("click", () => {

      const record = selectedRecord();

      if (!record) return;

      const values = getValues(record);

      if (!values) return;

      const prefix = target.value;

      if (!["new", "used"].includes(prefix)) return;

      const label = prefix === "new"
        ? "Neumaschine"
        : "Gebrauchtmaschine";

      if (!confirm(
        record.name + " als " + label
        + " übernehmen?"
      )) return;

      Object.entries(values).forEach(([key, value]) => {

        const field = document.getElementById(
          prefix + key
        );

        if (field) {

          field.value = Number(value.toFixed(2));
        }
      });

      const name = document.getElementById(
        prefix + "Name"
      );

      if (name) {

        name.value = record.name;
      }

      const active = document.getElementById(
        prefix + "Active"
      );

      if (active) {

        active.checked = true;

        active.dispatchEvent(
          new Event("change", {bubbles: true})
        );
      }

      if (typeof window.calculate === "function") {

        window.calculate();
      }

      status.textContent =
        "✓ Daten übernommen: " + record.name
        + ". Bitte Restwert und Finanzierung prüfen.";
    });

    const note = document.createElement("p");

    note.className = "note";

    note.textContent =
      "Vergleichszeitraum, Jahresstunden, "
      + "Dieselpreis, Fahrerkosten und Finanzierung "
      + "bleiben unverändert. Der Restwert muss "
      + "zum gewählten Vergleichszeitraum passen.";

    card.appendChild(note);

    main.prepend(card);
  }

  if (document.readyState === "loading") {

    document.addEventListener(
      "DOMContentLoaded", init
    );

  } else {

    init();
  }

})();
