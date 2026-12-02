
(function () {

  "use strict";

  const KEY = "agrocalc_records_v1";

  const TYPES = {
    maschinen: "Maschinenkalkulation",
    investition: "Investitionsrechnung",
    betriebsstunden: "Betriebsstundenermittlung",
    verrechnung: "Verrechnungssatz",
    vergleich: "Maschinenvergleich"
  };

  const type = location.pathname
    .split("/").pop().replace(".html", "");

  if (!Object.prototype.hasOwnProperty.call(
    TYPES, type
  )) return;

  let currentId = new URLSearchParams(
    location.search
  ).get("id");

  function getRecords() {

    const records = JSON.parse(
      localStorage.getItem(KEY) || "[]"
    );

    if (!Array.isArray(records)) {
      throw new Error("Ungültige Speicherdaten");
    }

    return records;
  }

  function uid() {

    if (window.crypto && crypto.randomUUID) {
      return crypto.randomUUID();
    }

    return Date.now().toString(36)
      + Math.random().toString(36).slice(2);
  }

  function fields() {

    return Array.from(
      document.querySelectorAll(
        "main input[id], main select[id], main textarea[id]"
      )
    ).filter(field =>
      !["button", "submit", "reset", "file",
        "password"].includes(field.type)
    );
  }

  function collectData() {

    const data = Object.create(null);

    fields().forEach(field => {

      data[field.id] =
        field.type === "checkbox"
        || field.type === "radio"
        ? field.checked
        : field.value;

    });

    return data;
  }

  function getName() {

    const ids = [
      "name",
      "machineName",
      "investmentName",
      "comparisonName",
      "serviceName"
    ];

    for (const id of ids) {

      const field = document.getElementById(id);

      if (field && field.value.trim()) {
        return field.value.trim();
      }
    }

    return "";
  }

  function readNumber(id) {

    const field = document.getElementById(id);

    return field ? Number(field.value) : 0;
  }

  function getSummary() {

    if (type !== "maschinen") return {};

    const price = readNumber("price");
    const rest = readNumber("rest");
    const years = readNumber("years");
    const hours = readNumber("hours");

    const interest =
      readNumber("interest") / 100;

    const fixed =
      (price - rest) / years
      + ((price + rest) / 2) * interest
      + readNumber("insurance")
      + readNumber("other");

    const variable =
      readNumber("diesel")
      * readNumber("fuelprice")
      + readNumber("repair")
      + readNumber("wear")
      + readNumber("driver");

    const hourCost = fixed / hours + variable;

    return {
      price: price,
      hours: hours,
      hourCost: hourCost,
      annualCost: hourCost * hours
    };
  }

  function recalculate() {

    fields().forEach(field => {

      field.dispatchEvent(
        new Event("input", {bubbles: true})
      );

      field.dispatchEvent(
        new Event("change", {bubbles: true})
      );

    });

    if (typeof window.calculate === "function") {
      window.calculate();
    }
  }

  function validate() {

    recalculate();

    const invalid = fields().some(field =>
      !field.disabled && !field.checkValidity()
    );

    if (invalid) return false;

    const error = document.getElementById("error");

    if (error
        && error.textContent.trim()
        && getComputedStyle(error).display !== "none"
        && !error.hidden) {

      return false;
    }

    return true;
  }

  function saveCalculation(asNew) {

    try {

      if (!validate()) {

        alert(
          "Bitte zuerst alle Eingaben überprüfen."
        );

        return;
      }

      const records = getRecords();

      const existing = !asNew
        ? records.find(record =>
          record.id === currentId
          && record.type === type
        )
        : null;

      const suggestedName = existing
        ? existing.name
        : getName() || TYPES[type];

      const name = prompt(
        "Bezeichnung der Kalkulation:",
        suggestedName
      );

      if (!name || !name.trim()) return;

      const summary = getSummary();

      if (!Object.values(summary).every(
        Number.isFinite
      )) {

        alert("Die Berechnung enthält ungültige Werte.");

        return;
      }

      const now = new Date().toISOString();

      const record = {
        id: existing ? existing.id : uid(),
        type: type,
        name: name.trim(),
        data: collectData(),
        summary: summary,
        inFleet: existing
          ? existing.inFleet === true
          : false,
        createdAt: existing
          ? existing.createdAt || now
          : now,
        updatedAt: now
      };

      if (existing) {

        const index = records.findIndex(item =>
          item.id === existing.id
        );

        records[index] = record;

      } else {

        records.push(record);
      }

      localStorage.setItem(
        KEY, JSON.stringify(records)
      );

      currentId = record.id;

      const url = new URL(location.href);

      url.searchParams.set("id", currentId);

      history.replaceState(null, "", url);

      document.getElementById(
        "agroSaveStatus"
      ).textContent =
        "Gespeichert: " + record.name;

      document.getElementById(
        "agroSaveButton"
      ).textContent =
        "Änderungen speichern";

      document.getElementById(
        "agroSaveCopy"
      ).hidden = false;

    } catch (error) {

      alert(
        "Speichern fehlgeschlagen: "
        + error.message
      );
    }
  }

  function loadCalculation() {

    if (!currentId) return;

    try {

      const record = getRecords().find(item =>
        item.id === currentId
        && item.type === type
      );

      if (!record) {

        currentId = null;

        alert(
          "Diese Kalkulation wurde nicht gefunden."
        );

        return;
      }

      fields().forEach(field => {

        if (!Object.prototype.hasOwnProperty.call(
          record.data, field.id
        )) return;

        const value = record.data[field.id];

        if (field.type === "checkbox"
            || field.type === "radio") {

          field.checked = value === true;

        } else {

          field.value = value;
        }

      });

      const nameField =
        document.getElementById("name");

      if (nameField && nameField.type === "text") {
        nameField.value = record.name;
      }

      recalculate();

      document.getElementById(
        "agroSaveStatus"
      ).textContent =
        "Geöffnet: " + record.name;

    } catch (error) {

      alert(
        "Kalkulation konnte nicht geladen werden."
      );
    }
  }

  function createButton(id, label, action) {

    const button = document.createElement("button");

    button.id = id;
    button.type = "button";
    button.textContent = label;

    button.style.cssText =
      "display:block;width:100%;padding:15px;"
      + "border:0;border-radius:10px;"
      + "background:#a4d65e;color:#101914;"
      + "font-size:16px;font-weight:bold;"
      + "margin-top:12px;cursor:pointer;";

    button.addEventListener("click", action);

    return button;
  }

  function init() {

    const main = document.querySelector("main");

    if (!main) return;

    const card = document.createElement("div");

    card.className = "card";

    card.style.cssText =
      "background:#1c2c23;padding:20px;"
      + "border:1px solid #34483b;"
      + "border-radius:16px;margin-top:18px;";

    const heading = document.createElement("h2");

    heading.textContent = "Kalkulation speichern";
    heading.style.color = "#a4d65e";

    card.appendChild(heading);

    const status = document.createElement("p");

    status.id = "agroSaveStatus";

    status.style.color = "#aab9af";

    status.textContent =
      "Speichere deine Berechnung unter Meine Maschinen.";

    card.appendChild(status);

    const saveButton = createButton(
      "agroSaveButton",
      "Kalkulation speichern",
      () => saveCalculation(false)
    );

    card.appendChild(saveButton);

    const copyButton = createButton(
      "agroSaveCopy",
      "Als neue Kalkulation speichern",
      () => saveCalculation(true)
    );

    copyButton.style.background = "#34483b";
    copyButton.style.color = "white";

    card.appendChild(copyButton);

    const overviewButton = createButton(
      "agroOverviewButton",
      "Zu meinen Maschinen",
      () => {
        location.href = "meine-maschinen.html";
      }
    );

    overviewButton.style.background = "#34483b";
    overviewButton.style.color = "white";

    card.appendChild(overviewButton);

    main.appendChild(card);

    loadCalculation();

    if (currentId) {

      saveButton.textContent =
        "Änderungen speichern";

    } else {

      copyButton.hidden = true;
      copyButton.style.display = "none";

      saveButton.addEventListener("click", () => {

        if (currentId) {
          copyButton.style.display = "block";
        }
      });
    }
  }

  if (document.readyState === "loading") {

    document.addEventListener(
      "DOMContentLoaded", init
    );

  } else {

    init();
  }

})();

