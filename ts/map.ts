
/*
    Arquivo responsável pela integração do Google Maps.

    Exibe a localização do IFBA - Campus Vitória da Conquista
    por meio de um mapa incorporado do Google Maps.

    A função de inicialização permite que outros módulos
    utilizem o mapa no Dashboard.
*/

const IFBA_MAP_URL = "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3856.7040172621128!2d-40.877134899999994!3d-14.841860700000005!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x7463bbe91f7ce5f%3A0x905c73ed9c6634b8!2sIFBA%20-%20Campus%20Vit%C3%B3ria%20da%20Conquista!5e0!3m2!1spt-BR!2sbr!4v1796934420042!5m2!1spt-BR!2sbr";


/*
    INTEGRAÇÃO COM O DASHBOARD — MEMBRO 5

    Para utilizar o mapa no Dashboard:
    1. Criar um elemento HTML com o identificador:
       <div id="mapa-ifba"></div>
    2. Importar esta função no módulo do Dashboard:
       import { initializeIfbaMap } from "./map.js";
    3. Chamar a função após o elemento estar disponível:
       initializeIfbaMap("mapa-ifba");

    Observação:
    A biblioteca jQuery deve estar carregada antes
    da execução do módulo.
*/

export function initializeIfbaMap(containerId: string): boolean {
    const $container = $(`#${containerId}`);

    if ($container.length === 0) {
        console.error("Área destinada ao Google Maps não encontrada.");
        return false;
    }

    const $mapFrame = $("<iframe>")
        .attr({
            src: IFBA_MAP_URL,
            width: "100%",
            height: "350",
            title: "Mapa do IFBA - Campus Vitória da Conquista",
            loading: "lazy",
            allowfullscreen: "",
            referrerpolicy: "strict-origin-when-cross-origin"
        })
        .css({
            border: "0",
            borderRadius: "12px"
        });
    $container.empty().append($mapFrame);
    return true;
}