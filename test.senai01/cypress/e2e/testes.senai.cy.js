// Suíte principal que agrupa todos os testes relacionados ao cabeçalho e menu do SENAI Bahia
describe('Testes do Cabeçalho e Menu - SENAI Bahia', () => {
  // Hook executado automaticamente antes de CADA caso de teste ('it')
  beforeEach(() => {
    // Intercepta requisições de arquivos .mp4 e retorna status 204 (Sem Conteúdo),
    // evitando carregar vídeos pesados que consomem memória e deixam o teste lento
    cy.intercept('**/*.mp4', { statusCode: 204 })

    cy.viewport(1366, 768)
    // Acessa a página inicial configurada na baseUrl do Cypress
    cy.visit('/')
    
    // Aguarda 1,5 segundo para dar tempo do pop-up promocional carregar na tela
    cy.wait(1500)
    // Verifica de forma condicional se o modal promocional (#pum-742) existe no DOM
    // (evita que o teste quebre caso o pop-up não apareça em algum momento)
    cy.get('body').then(($body) => {
      if ($body.find('#pum-742 .pum-close').length > 0) {
        // Clica no botão de fechar o pop-up mesmo que haja alguma sobreposição
        cy.get('#pum-742 .pum-close').click({ force: true })
        cy.wait(800)
      }
    })
  })

  // Teste 1: Valida a exibição da logo e o redirecionamento para a página inicial
  it('1. deve exibir a logo do SENAI no cabeçalho e redirecionar para a home', () => {
    // Busca o link da marca dentro do cabeçalho desktop, filtra apenas o elemento visível,
    // pega o primeiro encontrado, valida sua visibilidade e executa o clique
    cy.get('header.topo-desktop .marca a, header a[href*="senaibahia.com.br"]')
      .filter(':visible')
      .first()
      .should('be.visible')
      .click({ force: true })

    cy.wait(1200)
    // Garante que a URL atual após o clique seja exatamente a home do SENAI Bahia
    cy.url().should('eq', 'https://www.senaibahia.com.br/')
  })

  // Teste 2: Percorre e interage com os principais itens do menu de navegação
  it('2. deve clicar em cada item da barra superior pausadamente', () => {
    // Lista com os textos exatos dos menus que serão testados
    const itensMenu = ['Cursos', 'Aluno', 'Empresas', 'O SENAI', 'Atendimento']
    // Simula a passagem do mouse (hover) sobre o cabeçalho para ativar possíveis menus suspensos
    cy.get('header.topo-desktop').should('be.visible').trigger('mouseover', { force: true })
    cy.wait(1200)

    // Percorre cada item da lista, verifica se está visível, passa o mouse e clica
    itensMenu.forEach((item) => {
      cy.get('header.topo-desktop')
        .contains(item)
        .should('be.visible')
        .trigger('mouseover', { force: true })
        .click({ force: true })

      // Pausa entre um clique e outro para visualização da abertura de cada submenu
      cy.wait(1500)
    })
  })

  // Teste 3: Valida a abertura e o fechamento manual de um submenu
  it('3. deve abrir o submenu de Cursos e fechar no botão X', () => {
    // Localiza a opção "Cursos" no cabeçalho e clica para abrir o submenu
    cy.get('header.topo-desktop')
      .contains('Cursos')
      .click({ force: true })

    cy.wait(1500)
    // Localiza o botão de fechar (X) visível dentro do cabeçalho e clica para recolher o submenu
    cy.get('header.topo-desktop .fecha-submenu, header.topo-desktop button, header.topo-desktop a')
      .filter(':visible')
      .last()
      .click({ force: true })

    cy.wait(1500)
  })

  // Teste 4: Valida o acionamento da busca e a digitação no campo de pesquisa
  it('4. deve abrir a barra de pesquisa na lupa e digitar um termo pausadamente', () => {
    // Busca o ícone/botão da lupa usando seletores flexíveis e clica para exibir o campo de texto
    cy.get('header.topo-desktop .abre-busca, header.topo-desktop [class*="busca"], header.topo-desktop [class*="search"]')
      .filter(':visible')
      .first()
      .click({ force: true })

    cy.wait(1500)
    // Localiza o campo de input visível e digita "Técnico" com intervalo de 150ms entre cada letra
    cy.get('input[type="search"]:visible, input[type="text"]:visible')
      .first()
      .should('be.visible')
      .type('Técnico{enter}', { delay: 150 })

    cy.wait(2000)
  })
})