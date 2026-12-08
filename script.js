
const formBusca = document.getElementById("formBusca");
const inputCidade = document.getElementById("cidade");
const mensagem = document.getElementById("mensagem");
const painel = document.getElementById("painel");
const avisoInicial = document.getElementById("avisoInicial");

const btnLocalizacao = document.getElementById("btnLocalizacao");

// CÓDIGOS DO CLIMA
function obterClima(codigo) {

    const climas = {
        0: ["Céu limpo", "☀️", "Ótimo dia para passear!"],
        1: ["Poucas nuvens", "🌤️", "Tempo agradável para viajar."],
        2: ["Parcialmente nublado", "⛅", "Leve uma roupa extra."],
        3: ["Nublado", "☁️", "Pode ser um bom dia para passeios fechados."],
        45: ["Neblina", "🌫️", "Tenha atenção ao se deslocar."],
        48: ["Neblina", "🌫️", "Confira a visibilidade antes de sair."],
        51: ["Garoa leve", "🌦️", "Um guarda-chuva pode ajudar."],
        53: ["Garoa moderada", "🌦️", "Leve uma capa de chuva."],
        55: ["Garoa forte", "🌧️", "Prefira locais cobertos."],
        61: ["Chuva fraca", "🌦️", "Não esqueça o guarda-chuva."],
        63: ["Chuva moderada", "🌧️", "Organize passeios em locais fechados."],
        65: ["Chuva forte", "🌧️", "Acompanhe as condições do tempo."],
        71: ["Neve fraca", "🌨️", "Prepare roupas para o frio."],
        73: ["Neve moderada", "❄️", "Confira as condições locais."],
        75: ["Neve forte", "❄️", "Tenha cuidado nos deslocamentos."],
        80: ["Pancadas de chuva", "🌦️", "Pode chover durante o dia."],
        81: ["Chuva moderada", "🌧️", "Tenha um plano alternativo."],
        82: ["Chuva forte", "⛈️", "Prefira locais protegidos."],
        95: ["Trovoadas", "⛈️", "Evite atividades ao ar livre durante tempestades."],
        96: ["Trovoadas com granizo", "⛈️", "Acompanhe os avisos meteorológicos."],
        99: ["Tempestade com granizo", "⛈️", "Adie atividades externas."]
    };

    return climas[codigo] || [
        "Condição variável",
        "🌍",
        "Confira a previsão antes de viajar."
    ];
}


// BUSCAR CIDADE NA API OPEN-METEO
async function buscarCidade(nome) {

    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(nome)}&count=1&language=pt&format=json`;

    const resposta = await fetch(url);

    if (!resposta.ok) {
        throw new Error("Erro ao pesquisar a cidade.");
    }

    const dados = await resposta.json();

    if (!dados.results || dados.results.length === 0) {
        throw new Error("Cidade não encontrada!");
    }

    const cidade = dados.results[0];

    const nomeCompleto = [
        cidade.name,
        cidade.admin1,
        cidade.country
    ].filter(Boolean).join(", ");

    buscarPrevisao(
        cidade.latitude,
        cidade.longitude,
        nomeCompleto
    );
}


// BUSCAR PREVISÃO DO TEMPO
async function buscarPrevisao(latitude, longitude, nomeCidade) {

    mensagem.textContent = "Carregando informações do clima...";

    const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&forecast_days=5&timezone=auto`;

    const resposta = await fetch(url);

    if (!resposta.ok) {
        throw new Error("Erro ao consultar a previsão.");
    }

    const dados = await resposta.json();

    mostrarClima(dados, nomeCidade);
}


// MOSTRAR INFORMAÇÕES NA TELA
function mostrarClima(dados, nomeCidade) {

    const atual = dados.current;

    const clima = obterClima(atual.weather_code);

    document.getElementById("nomeCidade").textContent = nomeCidade;

    document.getElementById("dataAtual").textContent =
        new Date().toLocaleDateString("pt-BR", {
            weekday: "long",
            day: "numeric",
            month: "long"
        });

    document.getElementById("temperatura").textContent =
        Math.round(atual.temperature_2m);

    document.getElementById("iconeClima").textContent =
        clima[1];

    document.getElementById("descricaoClima").textContent =
        clima[0];

    document.getElementById("dicaViagem").textContent =
        clima[2];

    document.getElementById("sensacao").textContent =
        Math.round(atual.apparent_temperature);

    document.getElementById("umidade").textContent =
        atual.relative_humidity_2m;

    document.getElementById("vento").textContent =
        Math.round(atual.wind_speed_10m);


    // MOSTRAR PREVISÃO DOS PRÓXIMOS 5 DIAS

    const lista = document.getElementById("listaPrevisao");

    lista.innerHTML = "";

    dados.daily.time.forEach((data, indice) => {

        const climaDia = obterClima(
            dados.daily.weather_code[indice]
        );

        const dia = document.createElement("div");

        dia.className = "dia";

        const nomeDia = indice === 0
            ? "Hoje"
            : new Date(data + "T12:00:00")
                .toLocaleDateString("pt-BR", {
                    weekday: "short"
                });

        dia.innerHTML = `
            <strong>${nomeDia}</strong>

            <span class="simbolo">${climaDia[1]}</span>

            <p>${climaDia[0]}</p>

            <b>
                ${Math.round(dados.daily.temperature_2m_max[indice])}°
                /
                ${Math.round(dados.daily.temperature_2m_min[indice])}°
            </b>
        `;

        lista.appendChild(dia);

    });

    painel.hidden = false;

    avisoInicial.hidden = true;

    mensagem.textContent = "";
}


// BOTÃO DE PESQUISAR
formBusca.addEventListener("submit", async (event) => {

    event.preventDefault();

    const cidade = inputCidade.value.trim();

    if (cidade === "") {
        mensagem.textContent = "Digite uma cidade!";
        return;
    }

    painel.hidden = true;
    avisoInicial.hidden = true;

    try {

        await buscarCidade(cidade);

    } catch (erro) {

        mensagem.textContent = erro.message;

        avisoInicial.hidden = false;

    }

});


// USAR LOCALIZAÇÃO ATUAL
btnLocalizacao.addEventListener("click", () => {

    if (!navigator.geolocation) {

        mensagem.textContent =
            "Seu navegador não suporta localização.";

        return;
    }

    mensagem.textContent = "Obtendo sua localização...";

    navigator.geolocation.getCurrentPosition(

        async (posicao) => {

            try {

                painel.hidden = true;
                avisoInicial.hidden = true;

                const latitude = posicao.coords.latitude;
                const longitude = posicao.coords.longitude;

                await buscarPrevisao(
                    latitude,
                    longitude,
                    "Minha localização"
                );

            } catch (erro) {

                mensagem.textContent = erro.message;
                avisoInicial.hidden = false;

            }

        },

        () => {

            mensagem.textContent =
                "Não foi possível acessar sua localização. Permita o acesso no navegador.";

        }

    );

});
