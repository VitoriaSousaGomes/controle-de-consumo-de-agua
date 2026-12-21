const metaDiaria = document.querySelector("#qtd-desejada");
const salvarMeta = document.querySelector("#btn-meta");
const consumo = document.querySelector("#qtd-consumida");
const salvarConsumo = document.querySelector("#btn-consumo");
const progressoDiario = document.querySelector("section.progresso-diario h2");
const falta = document.querySelector("section.progresso-diario p");
const listaRegistros = document.querySelector("section.lista-de-registros");
const preenchimentoProgresso = document.querySelector("div.preenchimento-progresso");
const grafico = document.querySelector("div.grafico-barras");
let mensagens = document.querySelector("#mensagem")
let msgConsumo = document.querySelector("#registrar-consumo");


let qtdMeta = null;
let registros = [];
qtdMeta = Number(localStorage.getItem("metaDiaria"));
metaDiaria.value = qtdMeta;

salvarMeta.addEventListener("click", function() {
    qtdMeta = Number(metaDiaria.value);
    if (qtdMeta > 0) {
        localStorage.setItem("metaDiaria", qtdMeta);
        calcularConsumoDiario();
        renderizarGraficoSemanal();
        mensagens.textContent = "Meta definida com sucesso!";
    } else {
        mensagens.textContent = "Informe uma quantidade válida.";
    }
});


if (localStorage.getItem("salvarConsumo") != null ) {
    registros = JSON.parse(localStorage.getItem("salvarConsumo"));
} else {
    registros = [];
}
renderizarRegistros();
calcularConsumoDiario();
renderizarGraficoSemanal();

salvarConsumo.addEventListener("click", function() {
    let qtdConsumida = Number(consumo.value);
    let data = obterDataAtual();
    if (qtdConsumida > 0) {
        registros.push({
            id: Date.now(),
            quantidade: qtdConsumida,
            data: data,
        });
        localStorage.setItem("salvarConsumo", JSON.stringify(registros));
    } else {
        msgConsumo.textContent = "Informe uma quantidade válida.";
    }
    renderizarRegistros();
    calcularConsumoDiario();
    renderizarGraficoSemanal();
})



function renderizarRegistros() {
    const itensRegistros = document.querySelector("#itens-registros");
    itensRegistros.textContent = "";

    if(registros.length === 0) {
        let estadoVazio = document.createElement("div");
        estadoVazio.classList.add("estado-vazio");
        estadoVazio.textContent = "Ainda não há registro de consumo";
        itensRegistros.appendChild(estadoVazio);
        return;
    }

    registros.forEach(function(registro){
        let dataFormatada = registro.data.split("-").reverse().join("-");
        let item = document.createElement("div");
        item.textContent = `Quantidade registrada: ${registro.quantidade} | Data: ${dataFormatada}`;

        let botao = document.createElement("button");
        botao.textContent = "Excluir";
        botao.dataset.id = registro.id;
        botao.classList.add("btn-excluir");

        botao.addEventListener("click", function() {
            let idSelecionado = Number(this.dataset.id);
            registros = registros.filter(function(registro) {
                return registro.id !== idSelecionado;
            });

            localStorage.setItem("salvarConsumo", JSON.stringify(registros));
            renderizarRegistros();
            calcularConsumoDiario();
            renderizarGraficoSemanal();
        });

        item.appendChild(botao);
        itensRegistros.appendChild(item);
    })
};

function obterDataAtual() {
    let hoje = new Date();
    let ano = hoje.getFullYear();
    let mes = hoje.getMonth() + 1;
    let dia = hoje.getDate();

    let dataFormatada = `${ano}-${String(mes).padStart(2, "0")}-${String(dia).padStart(2, "0")}`;
    return dataFormatada;
}

function calcularConsumoDiario() {
    let totalConsumido = 0;
    let dataAtual = obterDataAtual();
    
    registros.forEach(function(registro) {
        if (registro.data === dataAtual) {
            totalConsumido += registro.quantidade;
        }
    })

    progressoDiario.textContent = `Total consumido hoje: ${totalConsumido} ml`;

    let quantidadeRestante = qtdMeta - totalConsumido;

    if (quantidadeRestante < 0) {
        quantidadeRestante = 0;
    }

    let porcentagem = 0;

    if (qtdMeta > 0) {
        porcentagem = totalConsumido/qtdMeta * 100;
    } else {
        porcentagem = 0;
    }

    if (porcentagem > 100) {
        porcentagem = 100;
    } 

    preenchimentoProgresso.style.width = `${porcentagem}%`;

    falta.textContent = `Faltam ${quantidadeRestante} ml para atingir sua meta.`;
}

function renderizarGraficoSemanal() {
    let data = new Date();
    data.setDate(data.getDate() - 6);

    let diasSemana = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
    grafico.textContent = "";

    for (let i = 0; i < 7; i++) {
        let totalDia = 0;

        data.setDate(data.getDate() + 1);
        let ano = data.getFullYear();
        let mes = data.getMonth() + 1;
        let dia = data.getDate();

        let dataFormatada = `${ano}-${String(mes).padStart(2, "0")}-${String(dia).padStart(2, "0")}`;

        let nomeDia = diasSemana[data.getDay()];
        let rotuloDia = document.createElement("div");
        rotuloDia.classList.add("rotulo-dia");
        rotuloDia.textContent = nomeDia;

        let colunaDia = document.createElement("div");
        colunaDia.classList.add("coluna-dia");

        registros.forEach(function(registro) {
            if(registro.data === dataFormatada) {
                totalDia += registro.quantidade;
            }
        })

        let barra = document.createElement("div");
        let preenchimento = document.createElement("div");

        barra.classList.add("barra-dia");
        preenchimento.classList.add("preenchimento-dia");

        barra.appendChild(preenchimento);
        colunaDia.appendChild(barra);
        colunaDia.appendChild(rotuloDia);

        let porcentagem = 0;

        if(qtdMeta > 0) {
            porcentagem = totalDia/qtdMeta * 100;
        }

        if (porcentagem > 100) {
            porcentagem = 100;
        }

        preenchimento.style.height = `${porcentagem}%`;

        grafico.appendChild(colunaDia);
    }
};

