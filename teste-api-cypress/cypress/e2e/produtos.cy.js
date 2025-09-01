// <reference types= "cypress" />
import contratos from '../Contratos/produtos.contrato'

let token
describe('Teste de API em Produtos', () => {
  let token
  beforeEach(() => {
    cy.token('fulano@qa.com' , 'teste').then(tkn => {
      token = tkn
    })
  })
  it.only('Deve Validar contrato de produtos com sucesso', () => {
    cy.request('produtos').then(response => {
      return contratos.validateAsync(response.body)
    })
  });

  it('Deve listar produtos - GET', () => {
    cy.request({
      method: 'GET',
      url: 'produtos',
    }).should((response) => {
      expect(response.status).to.eq(200)
      expect(response.body).to.have.property('produtos')  
    })  
  });

  it('Deve cadastrar produto com sucesso - POST', () => {
    let produto = 'Produto EBAC ' + Math.floor(Math.random() * 100000000000)
    cy.cadastrarProduto(token, produto , 100, 'Cabo USB C', 100)
    .should((response) => {
      expect(response.status).to.eq(201)
      expect(response.body.message).to.eq('Cadastro realizado com sucesso')  
    })
  })
  
  it('Deve validar mensagem de produto cadastrado anteriormente - POST', () => {
    cy.cadastrarProduto(token, 'Cabo USB 002', 100, 'Cabo USB C', 100)
    .should((response) => {
      expect(response.status).equal(400)
      expect(response.body.message).equal('Já existe produto com esse nome')
    })
  });

  it('Deve editar um produto com sucesso - PUT', () => {
    let produto = 'Produto EBAC Editado ' + Math.floor(Math.random() * 100000000000)
    cy.cadastrarProduto(token, produto , 100, 'Produto EBAC editado', 100)
         .then( (response) => {
            let id = response.body._id
            cy.request({
              method: 'PUT',
              url: `produtos/${id}`,
              headers: {authorization: token},
              body: {
                "nome": produto,
                "preco": 350,
                "descricao": "Produto EBAC editado",
                "quantidade": 100
              }
            }).then( (response) => {
              expect(response.status).to.eq(200)
              expect(response.body.message).to.eq('Registro alterado com sucesso')
            })
         })
  });

  it('Deve deletar um produto com sucesso - DELETE', () => {
    cy.cadastrarProduto(token, 'Produto EBAC para deletar' , 100, 'Cabo USB C', 100)
         .then( (response) => {
            let id = response.body._id
            cy.request({
              method: 'DELETE',
              url: `produtos/${id}`,
              headers: {authorization: token},
            }).then( (response) => {
              expect(response.status).to.eq(200)
              expect(response.body.message).to.eq('Registro excluído com sucesso')
            })
         })
  });
})  