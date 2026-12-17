# 🚌 NEWBUS - API e Sistema de Passagens de Ônibus

API RESTful completa em **Node.js** com **Express** integrada às telas do sistema NEWBUS (Login, Cadastro e Listagem/Reserva de Viagens).

---

## 🚀 Como Iniciar o Projeto

### 1. Instalar as dependências
Abra o terminal na pasta do projeto e execute:
```bash
npm install
```

### 2. Iniciar o servidor
```bash
npm start
```
Ou no modo desenvolvimento (com auto-reload):
```bash
npm run dev
```

O servidor estará disponível em: **`http://localhost:3333`**

---

## 📡 Endpoints da API

### 1. Status do Sistema
* **`GET /api/status`**
  * Retorna o status da API, número de viagens cadastradas, reservas e usuários.

---

### 2. Autenticação e Usuários
* **`POST /api/auth/register`**
  * Cria uma nova conta de usuário.
  * **Body (JSON):**
    ```json
    {
      "username": "yanjames",
      "email": "yan@newbus.com",
      "password": "senhaSegura123"
    }
    ```

* **`POST /api/auth/login`**
  * Autentica um usuário existente.
  * **Body (JSON):**
    ```json
    {
      "username": "yanjames",
      "password": "senhaSegura123"
    }
    ```

* **`GET /api/usuarios`**
  * Retorna a lista de usuários cadastrados (sem expor as senhas).

---

### 3. Viagens e Ônibus
* **`GET /api/viagens`**
  * Retorna todas as viagens disponíveis.
  * Suporta filtros por query parameters:
    * `/api/viagens?origem=João Pessoa`
    * `/api/viagens?destino=Campina Grande`
    * `/api/viagens?data=2026-11-01`

* **`GET /api/viagens/:id`**
  * Retorna os detalhes de uma viagem específica pelo ID.

* **`POST /api/viagens`**
  * Cadastra uma nova viagem.
  * **Body (JSON):**
    ```json
    {
      "origem": "João Pessoa - PB",
      "destino": "Campina Grande - PB",
      "data": "2026-11-05",
      "horario": "15:30",
      "empresa": "Expresso Paraibano",
      "preco": 38.50,
      "assentosTotais": 42
    }
    ```

* **`PUT /api/viagens/:id`**
  * Atualiza dados de uma viagem existente.

* **`DELETE /api/viagens/:id`**
  * Remove uma viagem do sistema.

---

### 4. Reservas de Passagens
* **`GET /api/reservas`**
  * Lista todas as reservas realizadas (ou `/api/reservas?email=seuemail@exemplo.com`).

* **`POST /api/reservas`**
  * Realiza a reserva de uma passagem e decrementa automaticamente os assentos disponíveis da viagem.
  * **Body (JSON):**
    ```json
    {
      "viagemId": 1,
      "passageiroNome": "Yan James",
      "passageiroEmail": "yan@newbus.com",
      "assento": 14
    }
    ```

* **`DELETE /api/reservas/:id`**
  * Cancela a reserva e devolve o assento para a viagem correspondente.

