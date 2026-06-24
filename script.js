const inputCidade = document.getElementById("inputCidade");
const btnBuscar = document.getElementById("btnBuscar");
const containerPrincipal = document.getElementById("containerPrincipal");
const efeitoRaio = document.getElementById("efeitoRaio");

const nomeCidadeHtml = document.getElementById("nomeCidade");
const climaIconeHtml = document.getElementById("climaIcone");
const temperaturaHtml = document.getElementById("temperatura");
const descricaoClimaHtml = document.getElementById("descricaoClima");
const umidadeHtml = document.getElementById("umidade");
const ventoHtml = document.getElementById("vento");
const previsaoSemanaHtml = document.getElementById("previsaoSemana");

btnBuscar.addEventListener("click", buscarClima);
inputCidade.addEventListener("keypress", (e) => {
  if (e.key === "Enter") buscarClima();
});

async function buscarClima() {
  const city = inputCidade.value.trim();
  if (!city) return alert("Por favor, digite uma cidade!");

  try {
    const geoUrl =
      "https://geocoding-api.open-meteo.com/v1/search?name=" +
      encodeURIComponent(city) +
      "&count=1&language=pt&format=json";
    const geoResponse = await fetch(geoUrl);
    const geoData = await geoResponse.json();

    if (!geoData.results || geoData.results.length === 0) {
      alert("Cidade não encontrada. Tente outra!");
      return;
    }

    const lat = geoData.results[0].latitude;
    const lon = geoData.results[0].longitude;
    const name = geoData.results[0].name;
    const country = geoData.results[0].country;

    const weatherUrl =
      "https://api.open-meteo.com/v1/forecast?latitude=" +
      lat +
      "&longitude=" +
      lon +
      "&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max&timezone=auto";
    const weatherResponse = await fetch(weatherUrl);
    const weatherData = await weatherResponse.json();

    nomeCidadeHtml.innerText = name + ", " + country;
    const tempAtual = Math.round(weatherData.current.temperature_2m);
    temperaturaHtml.innerText = tempAtual;
    umidadeHtml.innerText = weatherData.current.relative_humidity_2m + "%";
    ventoHtml.innerText =
      Math.round(weatherData.current.wind_speed_10m) + " km/h";

    const codigoClima = weatherData.current.weather_code;
    const infoEstilo = interpretarCodigoClima(codigoClima, tempAtual);

    descricaoClimaHtml.innerText = infoEstilo.texto;
    climaIconeHtml.innerText = infoEstilo.icone;

    aplicarEfeitosVisuais(infoEstilo.classeCss);
    montarPrevisaoSemana(weatherData.daily);
  } catch (error) {
    console.error("Erro:", error);
    alert("Erro ao buscar dados.");
  }
}

function interpretarCodigoClima(codigo, temperatura) {
  if (
    temperatura !== undefined &&
    temperatura <= 15 &&
    !(codigo >= 95 && codigo <= 99)
  ) {
    return { texto: "Frio Intenso", icone: "🥶", classeCss: "bg-chuva" };
  }

  if (codigo === 0)
    return { texto: "Céu Limpo", icone: "☀️", classeCss: "bg-sol" };
  if (codigo >= 1 && codigo <= 3)
    return {
      texto: "Parcialmente Nublado",
      icone: "⛅",
      classeCss: "bg-nublado",
    };
  if (codigo >= 45 && codigo <= 48)
    return { texto: "Névoa", icone: "🌫️", classeCss: "bg-nublado" };
  if (codigo >= 51 && codigo <= 67)
    return { texto: "Chuva Leve", icone: "🌧️", classeCss: "bg-chuva" };
  if (codigo >= 71 && codigo <= 86)
    return { texto: "Neve na Região", icone: "❄️", classeCss: "bg-nublado" };
  if (codigo >= 80 && codigo <= 82)
    return { texto: "Pancadas de Chuva", icone: "🌧️", classeCss: "bg-chuva" };
  if (codigo >= 95 && codigo <= 99)
    return { texto: "Tempestade!", icone: "⛈️", classeCss: "bg-tempestade" };

  return { texto: "Moderado", icone: "☁️", classeCss: "bg-nublado" };
}

function aplicarEfeitosVisuais(novaClasse) {
  containerPrincipal.classList.remove(
    "bg-sol",
    "bg-nublado",
    "bg-chuva",
    "bg-tempestade",
  );
  efeitoRaio.classList.remove("chuva-de-raios");

  containerPrincipal.classList.add(novaClasse);

  if (novaClasse === "bg-tempestade") {
    efeitoRaio.classList.add("chuva-de-raios");
  }
}

function montarPrevisaoSemana(dadosDiarios) {
  previsaoSemanaHtml.innerHTML = "";

  for (let i = 1; i < 6; i++) {
    const dataOriginal = dadosDiarios.time[i];
    const tempMax = Math.round(dadosDiarios.temperature_2m_max[i]);
    const codigoClima = dadosDiarios.weather_code[i];
    const infoDia = interpretarCodigoClima(codigoClima, tempMax);

    const diaSemana = new Date(dataOriginal + "T00:00:00")
      .toLocaleDateString("pt-BR", { weekday: "short" })
      .replace(".", "");

    const card = document.createElement("div");
    card.classList.add("forecast-card");
    card.innerHTML =
      "<span class='forecast-day'>" +
      diaSemana +
      "</span><span class='forecast-icon'>" +
      infoDia.icone +
      "</span><span class='forecast-temp'>" +
      tempMax +
      "°C</span>";
    previsaoSemanaHtml.appendChild(card);
  }
}
