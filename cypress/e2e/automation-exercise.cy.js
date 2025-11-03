

function randomEmail(prefix = 'qa.user') {
  const stamp = Date.now();
  return `${prefix}.${stamp}@example.test`;
}

function fillSignupForm(user) {
  // Formulário New User Signup
  cy.get('[data-qa="signup-name"], input[name="name"]').first().type(user.name);
  cy.get('[data-qa="signup-email"], form[action*="signup"] input[type="email"]').first().type(user.email);
  cy.get('[data-qa="signup-button"], form[action*="signup"] button[type="submit"], form[action*="signup"] .btn').first().click({force:true});

  // Account Information
  cy.get('#id_gender1, #id_gender2').first().check({ force: true });
  cy.get('[data-qa="password"], input#password').type(user.password, { log: false });
  cy.get('[data-qa="days"], select#days').select('10');
  cy.get('[data-qa="months"], select#months').select('May');
  cy.get('[data-qa="years"], select#years').select('1995');
  cy.get('#newsletter, [name="newsletter"]').check({ force: true });
  cy.get('#optin, [name="optin"]').check({ force: true });

  // Address Information
  cy.get('[data-qa="first_name"], #first_name').type(user.firstName);
  cy.get('[data-qa="last_name"], #last_name').type(user.lastName);
  cy.get('[data-qa="company"], #company').type('Empresa QA');
  cy.get('[data-qa="address"], #address1').type('Rua Cypress, 123');
  cy.get('[data-qa="address2"], #address2').type('Apto 101');
  cy.get('[data-qa="country"], #country').select('Canada');
  cy.get('[data-qa="state"], #state').type('Ontario');
  cy.get('[data-qa="city"], #city').type('Toronto');
  cy.get('[data-qa="zipcode"], #zipcode').type('12345');
  cy.get('[data-qa="mobile_number"], #mobile_number').type('11999998888');

  cy.get('[data-qa="create-account"], button[type="submit"].btn').first().click({force:true});
  cy.contains('b, h2, .title', 'Account Created', { matchCase: false }).should('be.visible');
  cy.get('[data-qa="continue-button"], a[data-qa="continue-button"], a.btn-primary').first().click({force:true});

  // Pode haver um redirecionamento com anúncio/overlay — garantir header visível
  cy.contains('a', 'Logged in as', { matchCase: false, timeout: 20000 }).should('be.visible');
}

let createdUser;


describe('Automation Exercise - Test Cases', () => {
  beforeEach(() => {
    cy.clearCookies();
    cy.clearLocalStorage();
    cy.visit('/');
    cy.get('a[href="/"]').should('be.visible');
  });

  it('TC01 – Register User', () => {
    // 1-3. Home
    cy.visit('/');
    cy.get('a[href="/"]').should('be.visible');
    cy.contains('Home').should('be.visible');

    // 4. Signup/Login
    cy.get('a[href="/login"]').click();

    // 5. Verifica 'New User Signup!'
    cy.contains('h2, .signup-form h2', 'New User Signup', { matchCase: false }).should('be.visible');

    // 6. Preenche nome e e-mail
    const user = {
      name: 'User QA',
      firstName: 'User',
      lastName: 'QA',
      email: randomEmail('user.qa'),
      password: 'P@ssw0rd!123'
    };
    cy.get('[data-qa="signup-name"], input[name="name"]').first().type(user.name);
    cy.get('[data-qa="signup-email"], form[action*="signup"] input[type="email"]').first().type(user.email);

    // 7. Clica Signup
    cy.get('[data-qa="signup-button"], form[action*="signup"] button[type="submit"], form[action*="signup"] .btn').first().click({force:true});

    // 8. Verifica 'ENTER ACCOUNT INFORMATION'
    cy.contains('h2, .title', 'Enter Account Information', { matchCase: false }).should('be.visible');

    // 9-12. Preenche todos os dados
    cy.get('#id_gender1, #id_gender2').first().check({ force: true });
    cy.get('[data-qa="password"], input#password').type(user.password, { log: false });
    cy.get('[data-qa="days"], select#days').select('10');
    cy.get('[data-qa="months"], select#months').select('May');
    cy.get('[data-qa="years"], select#years').select('1995');
    cy.get('#newsletter, [name="newsletter"]').check({ force: true });
    cy.get('#optin, [name="optin"]').check({ force: true });
    cy.get('[data-qa="first_name"], #first_name').type(user.firstName);
    cy.get('[data-qa="last_name"], #last_name').type(user.lastName);
    cy.get('[data-qa="company"], #company').type('Empresa QA');
    cy.get('[data-qa="address"], #address1').type('Rua Cypress, 123');
    cy.get('[data-qa="address2"], #address2').type('Apto 101');
    cy.get('[data-qa="country"], #country').select('Canada');
    cy.get('[data-qa="state"], #state').type('Ontario');
    cy.get('[data-qa="city"], #city').type('Toronto');
    cy.get('[data-qa="zipcode"], #zipcode').type('12345');
    cy.get('[data-qa="mobile_number"], #mobile_number').type('11999998888');

    // 13. Clica Create Account
    cy.get('[data-qa="create-account"], button[type="submit"].btn').first().click({force:true});

    // 14. Verifica 'ACCOUNT CREATED!'
    cy.contains('b, h2, .title', /account created!?/i, { timeout: 20000 }).should('be.visible');

    // 15. Clica Continue
    cy.get('[data-qa="continue-button"], a[data-qa="continue-button"], a.btn-primary').first().should('be.visible').click({force:true});

    // 16. Verifica 'Logged in as username'
    cy.contains('a', 'Logged in as', { matchCase: false, timeout: 20000 }).should('contain.text', user.firstName);

    // 17. Clica Delete Account
    cy.get('a[href="/delete_account"], a:contains("Delete Account")').first().click({force:true});

    // 18. Verifica 'ACCOUNT DELETED!' e clica Continue
    cy.contains('b, h2, .title', /account deleted!?/i, { timeout: 20000 }).should('be.visible');
    cy.get('[data-qa="continue-button"], a[data-qa="continue-button"], a.btn-primary').first().should('be.visible').click({force:true});

    createdUser = user; // para TC02 e TC05
  });

  it('TC02 – Login User com credenciais válidas', () => {
    // Cria usuário novo exclusivo para este teste
    const user = {
      name: 'Login QA',
      firstName: 'Login',
      lastName: 'QA',
      email: randomEmail('login.qa'),
      password: 'P@ssw0rd!123'
    };
    // Cadastro
    cy.visit('/');
    cy.get('a[href="/login"]').click();
    cy.contains('h2, .signup-form h2', 'New User Signup', { matchCase: false }).should('be.visible');
    cy.get('[data-qa="signup-name"], input[name="name"]').first().type(user.name);
    cy.get('[data-qa="signup-email"], form[action*="signup"] input[type="email"]').first().type(user.email);
    cy.get('[data-qa="signup-button"], form[action*="signup"] button[type="submit"], form[action*="signup"] .btn').first().click({force:true});
    cy.get('#id_gender1, #id_gender2').first().check({ force: true });
    cy.get('[data-qa="password"], input#password').type(user.password, { log: false });
    cy.get('[data-qa="days"], select#days').select('10');
    cy.get('[data-qa="months"], select#months').select('May');
    cy.get('[data-qa="years"], select#years').select('1995');
    cy.get('#newsletter, [name="newsletter"]').check({ force: true });
    cy.get('#optin, [name="optin"]').check({ force: true });
    cy.get('[data-qa="first_name"], #first_name').type(user.firstName);
    cy.get('[data-qa="last_name"], #last_name').type(user.lastName);
    cy.get('[data-qa="company"], #company').type('Empresa QA');
    cy.get('[data-qa="address"], #address1').type('Rua Cypress, 123');
    cy.get('[data-qa="address2"], #address2').type('Apto 101');
    cy.get('[data-qa="country"], #country').select('Canada');
    cy.get('[data-qa="state"], #state').type('Ontario');
    cy.get('[data-qa="city"], #city').type('Toronto');
    cy.get('[data-qa="zipcode"], #zipcode').type('12345');
    cy.get('[data-qa="mobile_number"], #mobile_number').type('11999998888');
    cy.get('[data-qa="create-account"], button[type="submit"].btn').first().click({force:true});
    cy.contains('b, h2, .title', /account created!?/i, { timeout: 20000 }).should('be.visible');
    cy.get('[data-qa="continue-button"], a[data-qa="continue-button"], a.btn-primary').first().should('be.visible').click({force:true});
    cy.contains('a', 'Logged in as', { matchCase: false, timeout: 20000 }).should('contain.text', user.firstName);
    cy.get('a[href="/logout"], a:contains("Logout")').first().click({force:true});
    cy.url().should('include', '/login');
    // Login
    cy.get('[data-qa="login-email"], input[name="email"]').first().type(user.email);
    cy.get('[data-qa="login-password"], input[name="password"]').first().type(user.password, { log: false });
    cy.get('[data-qa="login-button"], button[type="submit"].btn').first().click({force:true});
    cy.contains('a', 'Logged in as', { matchCase: false }).should('contain.text', user.firstName);
    cy.get('a[href="/delete_account"], a:contains("Delete Account")').first().click({force:true});
    cy.contains('b, h2, .title', /account deleted!?/i, { timeout: 20000 }).should('be.visible');
  });

  it('TC03 – Login inválido', () => {
    // 1-3. Home
    cy.visit('/');
    cy.get('a[href="/"]').should('be.visible');
    cy.contains('Home').should('be.visible');

    // 4. Signup/Login
    cy.get('a[href="/login"]').click();

    // 5. Verifica 'Login to your account'
    cy.contains('h2, .login-form h2', 'Login to your account', { matchCase: false }).should('be.visible');

    // 6. Preenche e-mail e senha inválidos
    cy.get('[data-qa="login-email"], input[name="email"]').first().type(randomEmail('invalid'));
    cy.get('[data-qa="login-password"], input[name="password"]').first().type('wrong-password', { log: false });

    // 7. Clica login
    cy.get('[data-qa="login-button"], button[type="submit"].btn').first().click({force:true});

    // 8. Verifica erro
    cy.contains('.error, p, .alert-danger', 'Your email or password is incorrect', { matchCase: false }).should('be.visible');
  });

  it('TC04 – Logout', () => {
    // Cria usuário novo exclusivo para este teste
    const user = {
      name: 'Logout QA',
      firstName: 'Logout',
      lastName: 'QA',
      email: randomEmail('logout.qa'),
      password: 'P@ssw0rd!123'
    };
    // Cadastro
    cy.visit('/');
    cy.get('a[href="/login"]').click();
    cy.contains('h2, .signup-form h2', 'New User Signup', { matchCase: false }).should('be.visible');
    cy.get('[data-qa="signup-name"], input[name="name"]').first().type(user.name);
    cy.get('[data-qa="signup-email"], form[action*="signup"] input[type="email"]').first().type(user.email);
    cy.get('[data-qa="signup-button"], form[action*="signup"] button[type="submit"], form[action*="signup"] .btn').first().click({force:true});
    cy.get('#id_gender1, #id_gender2').first().check({ force: true });
    cy.get('[data-qa="password"], input#password').type(user.password, { log: false });
    cy.get('[data-qa="days"], select#days').select('10');
    cy.get('[data-qa="months"], select#months').select('May');
    cy.get('[data-qa="years"], select#years').select('1995');
    cy.get('#newsletter, [name="newsletter"]').check({ force: true });
    cy.get('#optin, [name="optin"]').check({ force: true });
    cy.get('[data-qa="first_name"], #first_name').type(user.firstName);
    cy.get('[data-qa="last_name"], #last_name').type(user.lastName);
    cy.get('[data-qa="company"], #company').type('Empresa QA');
    cy.get('[data-qa="address"], #address1').type('Rua Cypress, 123');
    cy.get('[data-qa="address2"], #address2').type('Apto 101');
    cy.get('[data-qa="country"], #country').select('Canada');
    cy.get('[data-qa="state"], #state').type('Ontario');
    cy.get('[data-qa="city"], #city').type('Toronto');
    cy.get('[data-qa="zipcode"], #zipcode').type('12345');
    cy.get('[data-qa="mobile_number"], #mobile_number').type('11999998888');
    cy.get('[data-qa="create-account"], button[type="submit"].btn').first().click({force:true});
    cy.contains('b, h2, .title', /account created!?/i, { timeout: 20000 }).should('be.visible');
    cy.get('[data-qa="continue-button"], a[data-qa="continue-button"], a.btn-primary').first().should('be.visible').click({force:true});
    cy.contains('a', 'Logged in as', { matchCase: false, timeout: 20000 }).should('contain.text', user.firstName);
    cy.get('a[href="/logout"], a:contains("Logout")').first().click({force:true});
    cy.url().should('include', '/login');
    cy.contains('h2, .login-form h2', 'Login', { matchCase: false }).should('be.visible');
  });

  it('TC05 – Cadastro com e-mail já existente', () => {
    // Cria usuário novo exclusivo para este teste
    const user = {
      name: 'Existente QA',
      firstName: 'Existente',
      lastName: 'QA',
      email: randomEmail('existente.qa'),
      password: 'P@ssw0rd!123'
    };
    // Cadastro
    cy.visit('/');
    cy.get('a[href="/login"]').click();
    cy.contains('h2, .signup-form h2', 'New User Signup', { matchCase: false }).should('be.visible');
    cy.get('[data-qa="signup-name"], input[name="name"]').first().type(user.name);
    cy.get('[data-qa="signup-email"], form[action*="signup"] input[type="email"]').first().type(user.email);
    cy.get('[data-qa="signup-button"], form[action*="signup"] button[type="submit"], form[action*="signup"] .btn').first().click({force:true});
    cy.get('#id_gender1, #id_gender2').first().check({ force: true });
    cy.get('[data-qa="password"], input#password').type(user.password, { log: false });
    cy.get('[data-qa="days"], select#days').select('10');
    cy.get('[data-qa="months"], select#months').select('May');
    cy.get('[data-qa="years"], select#years').select('1995');
    cy.get('#newsletter, [name="newsletter"]').check({ force: true });
    cy.get('#optin, [name="optin"]').check({ force: true });
    cy.get('[data-qa="first_name"], #first_name').type(user.firstName);
    cy.get('[data-qa="last_name"], #last_name').type(user.lastName);
    cy.get('[data-qa="company"], #company').type('Empresa QA');
    cy.get('[data-qa="address"], #address1').type('Rua Cypress, 123');
    cy.get('[data-qa="address2"], #address2').type('Apto 101');
    cy.get('[data-qa="country"], #country').select('Canada');
    cy.get('[data-qa="state"], #state').type('Ontario');
    cy.get('[data-qa="city"], #city').type('Toronto');
    cy.get('[data-qa="zipcode"], #zipcode').type('12345');
    cy.get('[data-qa="mobile_number"], #mobile_number').type('11999998888');
    cy.get('[data-qa="create-account"], button[type="submit"].btn').first().click({force:true});
    cy.contains('b, h2, .title', /account created!?/i, { timeout: 20000 }).should('be.visible');
    cy.get('[data-qa="continue-button"], a[data-qa="continue-button"], a.btn-primary').first().should('be.visible').click({force:true});
    cy.contains('a', 'Logged in as', { matchCase: false, timeout: 20000 }).should('contain.text', user.firstName);
    cy.get('a[href="/logout"], a:contains("Logout")').first().click({force:true});
    cy.url().should('include', '/login');
    // Tenta cadastrar novamente com o mesmo e-mail
    cy.get('a[href="/login"]').click();
    cy.contains('h2, .signup-form h2', 'New User Signup', { matchCase: false }).should('be.visible');
    cy.get('[data-qa="signup-name"], input[name="name"]').first().type('Outro Nome');
    cy.get('[data-qa="signup-email"], form[action*="signup"] input[type="email"]').first().type(user.email);
    cy.get('[data-qa="signup-button"], form[action*="signup"] button[type="submit"], form[action*="signup"] .btn').first().click({force:true});
    cy.contains('.error, p, .alert-danger', 'Email Address already exist', { matchCase: false }).should('be.visible');
  });

  it('TC06 – Formulário de contato (Contact Us)', () => {
    // 1-3. Home
    cy.visit('/');
    cy.get('a[href="/"]').should('be.visible');
    cy.contains('Home').should('be.visible');

    // 4. Clica em Contact Us
    cy.get('a[href="/contact_us"]').click();

    // 5. Verifica 'GET IN TOUCH'
    cy.contains('h2, .title', 'Get In Touch', { matchCase: false }).should('be.visible');

    // 6. Preenche nome, email, assunto, mensagem
    cy.fixture('example.json').then((fx) => {
      cy.get('input[name="name"]').type(fx.name);
      cy.get('input[name="email"]').type(fx.email);
      cy.get('input[name="subject"], input#subject').type(fx.subject);
      cy.get('textarea[name="message"], textarea#message').type(fx.message);
    });

    // 7. Upload file
    cy.get('input[type="file"], input[name="upload_file"]').selectFile('cypress/fixtures/example.json', { force: true });

    // 8. Clica Submit
    cy.get('input[type="submit"], input[value="Submit"], button[type="submit"]').first().click();

    // 9. Clica OK (alert)
    cy.on('window:alert', (txt) => {
      expect(txt).to.match(/success/i);
    });

    // 10. Verifica mensagem de sucesso
    cy.contains('.status, .alert-success, div', 'Success! Your details have been submitted successfully', { matchCase: false }).should('be.visible');

    // 11. Clica Home e verifica que voltou para home
    cy.get('a[href="/"]').first().click({force:true});
    cy.url().should('eq', Cypress.config().baseUrl + '/');
  });

  it('TC08 – Verificar produtos e página de detalhes', () => {
    // 1-3. Home
    cy.visit('/');
    cy.get('a[href="/"]').should('be.visible');
    cy.contains('Home').should('be.visible');

    // 4. Clica em Products
    cy.get('a[href="/products"]').click();

    // 5. Verifica ALL PRODUCTS
    cy.url().should('include', '/products');
    cy.contains('h2, .title', 'All Products', { matchCase: false }).should('be.visible');

    // 6. Lista de produtos visível
    cy.get('.product-image-wrapper, .features_items .col-sm-4').should('have.length.greaterThan', 0);

    // 7. Clica em View Product do primeiro produto
    cy.get('a[href*="/product_details/"]').first().click();

    // 8. Verifica página de detalhes
    cy.url().should('include', '/product_details/');
    cy.get('.product-information').should('be.visible')
      .within(() => {
        cy.contains(/name|brand|price|availability|condition/i);
      });
  });

  it('TC09 – Buscar produto', () => {
    // 1-3. Home
    cy.visit('/');
    cy.get('a[href="/"]').should('be.visible');
    cy.contains('Home').should('be.visible');

    // 4. Clica em Products
    cy.get('a[href="/products"]').click();

    // 5. Verifica ALL PRODUCTS
    cy.url().should('include', '/products');
    cy.contains('h2, .title', 'All Products', { matchCase: false }).should('be.visible');

    // 6. Busca produto
    cy.get('#search_product, input[name="search"]').type('Dress');
    cy.get('#submit_search, button[type="submit"], .search_button').first().click();

    // 7. Verifica Searched Products
    cy.contains('h2, .title', 'Searched Products', { matchCase: false }).should('be.visible');

    // 8. Verifica produtos relacionados
    cy.get('.product-image-wrapper, .features_items .col-sm-4').should('have.length.greaterThan', 0);
  });

  it('TC10 – Cadastrar e-mail na área de subscription', () => {
    // 1-3. Home
    cy.visit('/');
    cy.get('a[href="/"]').should('be.visible');
    cy.contains('Home').should('be.visible');

    // 4. Scroll até o footer
    cy.get('footer').scrollIntoView();

    // 5. Verifica texto SUBSCRIPTION
    cy.contains('h2, .single-widget h2, .footer-widget h2', 'Subscription', { matchCase: false }).should('be.visible');

    // 6. Preenche e-mail e clica
    cy.get('#susbscribe_email, #subscribe_email').type(randomEmail('subscription'));
    cy.get('#subscribe, button#subscribe').click();

    // 7. Verifica mensagem de sucesso
    cy.contains('#success-subscribe, .alert-success, div', 'You have been successfully subscribed', { matchCase: false }).should('be.visible');
  });

  it('TC15 – Place Order: Register before Checkout', () => {
    // 1-2. Navega para home
    cy.visit('/');
    cy.get('a[href="/"]').should('be.visible');

    // 3. Verifica home
    cy.contains('Home').should('be.visible');

    // 4. Clica em Signup/Login
    cy.get('a[href="/login"]').click();
    cy.contains('h2, .signup-form h2', 'New User Signup', { matchCase: false }).should('be.visible');

    // 5. Preenche cadastro
    const user = {
      name: 'Pedido QA',
      firstName: 'Pedido',
      lastName: 'QA',
      email: randomEmail('pedido.qa'),
      password: 'P@ssw0rd!123'
    };
    fillSignupForm(user);

    // 6. Após cadastro, tenta clicar Continue, se não existir, aguarda header 'Logged in as'
    cy.get('body').then($body => {
      if ($body.find('[data-qa="continue-button"], a[data-qa="continue-button"], a.btn-primary').length) {
        cy.get('[data-qa="continue-button"], a[data-qa="continue-button"], a.btn-primary').first().click({force:true});
      }
    });
    // 7. Verifica 'Logged in as username' (aguarda até 20s)
    cy.contains('a', 'Logged in as', { matchCase: false, timeout: 20000 }).should('contain.text', user.firstName);

    // 8. Adiciona produto ao carrinho
    cy.get('a[href="/products"]').click();
    cy.get('a[data-product-id], .add-to-cart').first().click({ force: true });
    cy.contains('button, a', 'Continue Shopping', { matchCase: false }).then(($btn) => {
      if ($btn.is(':visible')) cy.wrap($btn).click({ force: true });
    });
    cy.get('#cartModal').should('not.be.visible');

    // 9. Clica em Cart
    cy.get('a[href="/view_cart"], a:has(i.fa-shopping-cart)').first().click({force:true});

    // 10. Verifica página do carrinho
    cy.url().should('include', '/view_cart');
    cy.get('#cart_info_table, .cart_info').should('be.visible');

    // 11. Clica em Proceed To Checkout
    cy.contains('a.btn, a', 'Proceed To Checkout', { matchCase: false }).first().click({ force: true });

    // 12. Verifica Address Details e Review Order
    cy.contains('h2, .title', /address details|review your order|checkout/i).should('be.visible');

    // 13. Preenche comentário e clica Place Order
    cy.get('textarea[name="message"], textarea#message, textarea').first().type('Pedido automatizado via Cypress.');
    cy.contains('button, a', 'Place Order', { matchCase: false }).first().click({force:true});

    // 14. Preenche dados de pagamento
    cy.get('input[name="name_on_card"], input#name-on-card').type('Pedido QA');
    cy.get('input[name="card_number"], input#card-number').type('4111111111111111');
    cy.get('input[name="cvc"], input#cvc').type('123');
    cy.get('input[name="expiry_month"], input#expiry-month').type('12');
    cy.get('input[name="expiry_year"], input#expiry-year').type('2028');

    // 15. Clica Pay and Confirm Order
    cy.contains('button, a', 'Pay and Confirm Order', { matchCase: false }).first().click({force:true});

    // 16. Verifica mensagem de sucesso (variações, timeout maior, assert manual)
    cy.get('body', { timeout: 40000 }).then($body => {
      const found = $body.find('.alert-success, .status, div').filter((i, el) =>
        /order has been placed|order placed|success/i.test(el.innerText)
      );
      if (!found.length) {
        cy.screenshot('tc15-order-success-fail');
        throw new Error('Mensagem de sucesso do pedido não encontrada!');
      }
    });

    // 17. Clica Delete Account
    cy.get('a[href="/delete_account"], a:contains("Delete Account")').first().click({force:true});

    // 18. Verifica ACCOUNT DELETED! e clica Continue
    cy.contains('b, h2, .title', 'Account Deleted', { matchCase: false, timeout: 20000 }).should('be.visible');
    cy.get('[data-qa="continue-button"], a[data-qa="continue-button"], a.btn-primary').first().click({force:true});
  });
});
