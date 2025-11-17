import sqlite3
from flask import Flask, request, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

# --- Configuração do Banco de Dados Unificado ---
def setup_database():
    # Usaremos um único banco de dados para tudo
    conn = sqlite3.connect('banco_principal.sqlite', check_same_thread=False)
    cursor = conn.cursor()
    
    # Tabela 1: Para os utilizadores do app (login/cadastro)
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS usuarios (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nome TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        senha TEXT NOT NULL
    )
    ''')

    # Tabela 2: Para os nomes dos clientes (do sistema de fiado)
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS clientes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nome TEXT NOT NULL UNIQUE
    )
    ''')
    

    # Tabela 3: Para os itens comprados a fiado por cada cliente
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS itens_fiado (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        cliente_nome TEXT NOT NULL,
        nome_produto TEXT NOT NULL,
        preco REAL NOT NULL,
        data TEXT NOT NULL
    )
    ''')
    
    conn.commit()
    conn.close()

# --- Rotas de Autenticação (do seu servidor de login) ---
@app.route('/cadastro', methods=['POST'])
def cadastrar_usuario():
    dados = request.get_json()
    nome = dados.get('nome')
    email = dados.get('email')
    senha = dados.get('senha')
    if not nome or not email or not senha:
        return jsonify({'erro': 'Todos os campos são obrigatórios'}), 400
    conn = sqlite3.connect('banco_principal.sqlite', check_same_thread=False)
    cursor = conn.cursor()
    try:
        cursor.execute("INSERT INTO usuarios (nome, email, senha) VALUES (?, ?, ?)", (nome, email, senha))
        conn.commit()
        return jsonify({'mensagem': 'Utilizador registado com sucesso!'}), 201
    except sqlite3.IntegrityError:
        return jsonify({'erro': 'E-mail já registado.'}), 409
    finally:
        conn.close()

@app.route('/login', methods=['POST'])
def login_usuario():
    dados = request.get_json()
    email = dados.get('email')
    senha = dados.get('senha')
    if not email or not senha:
        return jsonify({'erro': 'E-mail e senha são obrigatórios'}), 400
    conn = sqlite3.connect('banco_principal.sqlite', check_same_thread=False)
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM usuarios WHERE email = ? AND senha = ?", (email, senha))
    utilizador = cursor.fetchone()
    conn.close()
    if utilizador:
        dados_utilizador = {'nome': utilizador[1], 'email': utilizador[2]}
        return jsonify({'mensagem': 'Login bem-sucedido!', 'usuario': dados_utilizador}), 200
    else:
        return jsonify({'erro': 'E-mail ou senha inválidos.'}), 401

# --- Rotas para Gerir Clientes e Listas de Fiado ---

# ROTA PARA BUSCAR O RESUMO DAS DÍVIDAS DE TODOS OS CLIENTES
@app.route('/listas_resumo', methods=['GET'])
def get_listas_resumo():
    conn = sqlite3.connect('banco_principal.sqlite', check_same_thread=False)
    cursor = conn.cursor()
    cursor.execute("SELECT cliente_nome, SUM(preco) as total FROM itens_fiado GROUP BY cliente_nome")
    listas = cursor.fetchall()
    conn.close()
    resumo_listas = [{'cliente_nome': lista[0], 'total': lista[1]} for lista in listas]
    return jsonify(resumo_listas)

# ROTA PARA BUSCAR OS ITENS DE UM CLIENTE ESPECÍFICO
@app.route('/lista/<cliente_nome>', methods=['GET'])
def get_detalhes_lista(cliente_nome):
    cliente_nome = cliente_nome.strip()
    conn = sqlite3.connect('banco_principal.sqlite', check_same_thread=False)
    cursor = conn.cursor()
    cursor.execute("SELECT id, nome_produto, preco, data FROM itens_fiado WHERE cliente_nome = ?", (cliente_nome,))
    itens = cursor.fetchall()
    conn.close()
    detalhes_itens = [{'id': item[0], 'nome': item[1], 'preco': item[2], 'data': item[3]} for item in itens]
    return jsonify(detalhes_itens)

# ROTA PARA ADICIONAR UM NOVO ITEM A UMA LISTA
@app.route('/item', methods=['POST'])
def add_item():

    dados = request.get_json()

    cliente_nome = dados['cliente_nome'].strip()  # remove espaços extras
    nome_produto = dados['nome_produto'].strip()
    preco = float(dados['preco'])
    data = dados['data'].strip()

    conn = sqlite3.connect('banco_principal.sqlite', check_same_thread=False)
    cursor = conn.cursor()
    cursor.execute("INSERT INTO itens_fiado (cliente_nome, nome_produto, preco, data) VALUES (?, ?, ?, ?)",
                   (cliente_nome , nome_produto, preco, data))
    conn.commit()
    conn.close()
    return jsonify({'mensagem': 'Item adicionado com sucesso!'}), 201

# ROTA PARA REMOVER UM ITEM DE UMA LISTA
@app.route('/item/<int:item_id>', methods=['DELETE'])
def delete_item(item_id):
    conn = sqlite3.connect('banco_principal.sqlite', check_same_thread=False)
    cursor = conn.cursor()
    cursor.execute("DELETE FROM itens_fiado WHERE id = ?", (item_id,))
    conn.commit()
    conn.close()
    return jsonify({'mensagem': 'Item removido com sucesso'}), 200


if __name__ == '__main__':
    setup_database()
    app.run(host='0.0.0.0', port=5000, debug=True)


conn = sqlite3.connect('banco_principal.sqlite')
cursor = conn.cursor()
cursor.execute("SELECT DISTINCT cliente_nome FROM itens_fiado")
print(cursor.fetchall())
conn.close()
