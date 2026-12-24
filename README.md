
# BuscaBus GTFS Studio

![Versão](https://img.shields.io/badge/versão-0.1.0-blue)
![Status](https://img.shields.io/badge/status-em_desenvolvimento-orange)
![GitHub Pages](https://img.shields.io/badge/GitHub_Pages-ativo-green)

Sistema web para gerenciamento, edição, validação,
importação e exportação de dados de transporte público
no padrão GTFS (General Transit Feed Specification).

## Acessar a aplicação

A aplicação está hospedada no GitHub Pages.

**Endereço oficial:**

https://buscabus.github.io/buscabus-gtfs-studio/

## Versão

- Versão atual: 0.1.0
- Status: Em desenvolvimento
- Front-end: Publicado
- Hospedagem: Ativa
- Banco de dados: Aguardando implementação
- Autenticação: Aguardando configuração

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
- Publicação automática pela branch main
- Protocolo HTTPS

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
- Estrutura para exibição de traçados e paradas.
- Cache de traçados em memória.
- Estrutura de autenticação Google.
- Estrutura de comunicação com a API.
- Estrutura para processamento de registros em lotes.
- Limpeza de dados entre sessões.
- Hospedagem pública no GitHub Pages.

## Módulos do sistema

| Módulo | Situação |
|---|---|
| Visão geral | Interface implementada |
| Agências | Planejado |
| Linhas | Planejado |
| Paradas | Planejado |
| Traçados | Planejado |
| Viagens | Planejado |
| Calendários | Planejado |
| Horários | Planejado |
| Tarifas | Planejado |
| Importação GTFS | Planejado |
| Exportação GTFS | Planejado |
| Validação GTFS | Planejado |
| Configurações | Planejado |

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

Os diretórios vazios poderão não aparecer no
repositório remoto até receberem arquivos.

## Arquitetura

A aplicação utiliza uma interface web estática,
hospedada no GitHub Pages.

A comunicação autenticada com o Google Apps Script
será implementada nas próximas etapas.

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

## Publicação

A publicação é realizada automaticamente pelo
GitHub Pages após o envio de alterações para
a branch main.

Configurações:

- Source: Deploy from a branch
- Branch: main
- Diretório: / (root)
- HTTPS: Habilitado

### Fluxo de desenvolvimento

1. Desenvolver as alterações no VS Code.
2. Testar localmente com Live Server.
3. Realizar o commit no GitHub Desktop.
4. Executar Push origin.
5. Aguardar a implantação no GitHub Pages.
6. Conferir a aplicação publicada.

## Testes realizados

- Carregamento dos arquivos HTML, CSS e JavaScript.
- Inicialização dos módulos.
- Navegação dinâmica.
- Cancelamento de requisições.
- Responsividade.
- Funcionamento do mapa.
- Verificações pré-publicação.
- Implantação no GitHub Pages.
- Funcionamento da aplicação via HTTPS.
- Diagnóstico da aplicação publicada: 15/15.
- Carregamento dos arquivos publicados: 14/14.

Os testes de integração real com o banco de dados,
autenticação Google e API serão realizados
nas próximas etapas.

## Histórico de versões

### 0.1.0

- Criação da estrutura inicial do projeto.
- Desenvolvimento da interface principal.
- Implementação dos módulos JavaScript iniciais.
- Configuração do mapa interativo.
- Testes locais.
- Publicação do código-fonte no GitHub.
- Configuração do GitHub Pages.
- Testes da aplicação hospedada.

## Próximas etapas

- Estruturação do banco de dados.
- Configuração do Google Sheets.
- Organização do armazenamento no Google Drive.
- Desenvolvimento do Google Apps Script.
- Configuração da autenticação Google.
- Integração entre front-end e back-end.
- Desenvolvimento dos módulos GTFS.
- Importação, exportação e validação de dados.

## Repositório

https://github.com/BuscaBus/buscabus-gtfs-studio

## Referências

- GTFS: https://gtfs.org/
- Leaflet: https://leafletjs.com/
- Lucide: https://lucide.dev/
- Google Apps Script: https://developers.google.com/apps-script
- GitHub Pages: https://pages.github.com/

## Desenvolvimento

BuscaBus GTFS Studio

Projeto em desenvolvimento contínuo.
