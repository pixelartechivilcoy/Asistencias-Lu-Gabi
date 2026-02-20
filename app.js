const SHEET_URL =
  "https://docs.google.com/spreadsheets/d/e/2PACX-1vQ9w-Fjhu_Yhkz8_9ZJcHVIl3bHCstcUb6D7cpbwarRC2zhk_5Zeh3g14O6zFWc9whegHRawT8R1HUR/pub?gid=1718199711&single=true&output=csv&nocache=" + Date.now();

const lista = document.querySelector(".panel-lista");
let todasLasConfirmaciones = [];

Papa.parse(SHEET_URL, {
  download: true,
  header: true,
  complete: function (results) {

    lista.innerHTML = "";
    todasLasConfirmaciones = [];

    results.data.forEach(row => {

      if (!row["Vas a asistir?"]) return;

      const estado = row["Vas a asistir?"];
      const cantidad = row["Cantidad de personas"];
      const textoPersonas = row["Nombre"] || "";
      const mensaje = row["Mensaje"] || "";

      const personas = textoPersonas
        .split(/\r?\n/)
        .map(l =>
          l.replace(/^Invitado\s*\d+:\s*/i, "").trim()
        )
        .filter(Boolean);

      const bloque = document.createElement("div");
      bloque.className = "confirmacion";

      bloque.dataset.estado = estado.toLowerCase();
      bloque.dataset.cantidad = cantidad;

      bloque.innerHTML = `
        <div class="confirmacion-header">
          <div class="estado">${estado}</div>
          <div class="cantidad">${cantidad} personas</div>
        </div>

        <div class="personas">
          ${personas.map(p => {
            const partes = p.split("–");
            const nombre = partes[0]?.trim() || p.trim();
            const dieta = partes[1]?.trim() || "";
            return `
              <div class="persona">
                <div class="persona-nombre">${nombre}</div>
                <div class="persona-dieta">${dieta}</div>
              </div>
            `;
          }).join("")}
        </div>

        ${
          mensaje
            ? `
              <div class="mensaje">
                <strong>Mensaje</strong>
                ${mensaje}
              </div>
            `
            : ""
        }
      `;

      lista.appendChild(bloque);
      todasLasConfirmaciones.push(bloque);

    });

    activarFiltros();
  }
});

function activarFiltros() {

  const botones = document.querySelectorAll(".filtro");

  botones.forEach(boton => {
    boton.addEventListener("click", () => {

      botones.forEach(b => b.classList.remove("activo"));
      boton.classList.add("activo");

      const texto = boton.textContent.trim().toLowerCase();

      todasLasConfirmaciones.forEach(bloque => {

        let mostrar = true;

        const estado = bloque.dataset.estado;
        const cantidad = parseInt(bloque.dataset.cantidad, 10);

        if (texto === "confirmados") {
          mostrar = estado.includes("confirmo");
        }

        if (texto === "no confirmados") {
          mostrar = !estado.includes("confirmo");
        }

        if (texto === "1–2 personas") {
          mostrar = cantidad <= 2;
        }

        if (texto === "3+ personas") {
          mostrar = cantidad >= 3;
        }

        if (texto === "todos") {
          mostrar = true;
        }

        bloque.style.display = mostrar ? "" : "none";
      });

    });
  });
}


