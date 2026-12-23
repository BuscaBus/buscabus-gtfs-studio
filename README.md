
# BuscaBus GTFS Studio

Sistema web para gerenciamento, edição, validação,
importação e exportação de dados de transporte público
no padrão GTFS (General Transit Feed Specification).

## Versão

Versão atual: 0.1.0

Status: Em desenvolvimento.

## Objetivo

Disponibilizar uma plataforma integrada para organização
e manutenção de bases de dados GTFS, facilitando o
gerenciamento de linhas, paradas, traçados, viagens,
calendários, horários e tarifas do transporte público.

## Tecnologias

### Front-end

- HTML5
- CSS3
- JavaScript
- Leaflet 1.9.4
- Lucide 0.456.0

### Back-end planejado

- Google Apps Script
- Google Apps Script Execution API
- Google OAuth 2.0

### Armazenamento planejado

- Google Sheets
- Google Drive

### Hospedagem

- GitHub Pages

### Ambiente de desenvolvimento

- Visual Studio Code
- GitHub Desktop
- Live Server

## Funcionalidades implementadas

- Interface principal responsiva.
- Menu lateral expansível e recolhível.
- Navegação dinâmica entre módulos.
- Dashboard com indicadores.
- Mapa interativo utilizando Leaflet.
- Gerenciamento de camadas geográficas.
- Exibição de traçados e paradas.
- Cache de traçados em memória.
- Estrutura de autenticação Google.
- Estrutura de comunicação com a API.
- Processamento de registros em lotes.
- Limpeza de dados entre sessões.

## Módulos planejados

- Visão geral.
- Agências.
- Linhas.
- Paradas.
- Traçados.
- Viagens.
- Calendários.
- Horários.
- Tarifas.
- Importação GTFS.
- Exportação GTFS.
- Validação GTFS.
- Configurações.

## Estrutura do projeto

    buscabus-gtfs-studio/
    |
    |-- apps-script/
    |
    |-- assets/
    |   |-- icons/
    |   |-- images/
    |   |-- libs/
    |
    |-- css/
    |   |-- style.css
    |   |-- layout.css
    |   |-- sidebar.css
    |   |-- forms.css
    |   |-- tables.css
    |   |-- modal.css
    |   |-- map.css
    |
    |-- js/
    |   |-- config.js
    |   |-- utils.js
    |   |-- auth.js
    |   |-- api.js
    |   |-- sidebar.js
    |   |-- map.js
    |   |-- app.js
    |
    |-- pages/
    |
    |-- .gitattributes
    |-- .gitignore
    |-- index.html
    |-- README.md

## Arquitetura

A aplicação utiliza uma interface web estática,
com comunicação autenticada com o Google Apps Script
prevista para as próximas etapas.

O Google Sheets será utilizado para armazenar os
registros estruturados, enquanto o Google Drive
será utilizado para arquivos e dados complementares.

A arquitetura prevê a geração de horários GTFS
a partir de padrões de viagens, sequências de
paradas e horários de partida.

## Segurança

O código-fonte da aplicação está em um repositório
público.

Os dados operacionais deverão permanecer privados,
com acesso controlado por autenticação Google e
validações realizadas no servidor.

Credenciais privadas, tokens de acesso, arquivos
de dados e backups não devem ser publicados
no repositório.

Nesta versão, a autenticação e a comunicação
com a API permanecem desabilitadas.

## Executar localmente

1. Clonar o repositório.
2. Abrir a pasta no Visual Studio Code.
3. Instalar a extensão Live Server.
4. Abrir o arquivo index.html.
5. Selecionar Open with Live Server.

Endereço local padrão:

http://127.0.0.1:5500/

## Repositório

https://github.com/BuscaBus/buscabus-gtfs-studio

## Endereço previsto da aplicação

https://buscabus.github.io/buscabus-gtfs-studio/

A publicação no GitHub Pages será configurada
nas próximas etapas.

## Referências

- GTFS: https://gtfs.org/
- Leaflet: https://leafletjs.com/
- Lucide: https://lucide.dev/
- Google Apps Script: https://developers.google.com/apps-script

## Desenvolvimento

BuscaBus GTFS Studio

Projeto em desenvolvimento contínuo.
