import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, FlatList, Alert, Modal, Platform, KeyboardAvoidingView, Image, } from 'react-native';
import HeaderHome from './headerHome';

// IP do servidor
const IP_DO_SEU_SERVIDOR = '192.168.100.121';
const URL_API = `http://${IP_DO_SEU_SERVIDOR}:5000`;

// Componente principal
export default function TelaFiadoUnificada({ navigation }) {
  const [listasResumo, setListasResumo] = useState([]);
  const [modalVisivel, setModalVisivel] = useState(false);
  const [clienteSelecionado, setClienteSelecionado] = useState(null);

  const fetchListasResumo = async () => {
    try {
      const response = await fetch(`${URL_API}/listas_resumo`);
      if (!response.ok) throw new Error('Erro na resposta do servidor');
      const data = await response.json();
      setListasResumo(data);
    } catch (error) {
      Alert.alert(
        'Erro de Conexão',
        'Não foi possível buscar as listas do servidor.'
      );
    }
  };

  useEffect(() => {
    fetchListasResumo();
  }, []);

  const abrirModal = (nomeCliente) => {
    setClienteSelecionado(nomeCliente);
    setModalVisivel(true);
  };

  const fecharModal = () => {
    setModalVisivel(false);
    fetchListasResumo(); 
  };

  const totalFiado = () => {
    return listasResumo.reduce((soma, item) => soma + item.total, 0);
  };

  const totalClientes = () => {
    return listasResumo.filter((item) => item.total > 0).length;
  };

  return (
    <View>
    <HeaderHome navigation={navigation}/>
    <View style={styles.container}>
      <Text style={styles.tituloPrincipal}>Clientes com Fiado</Text>
      <View  style={{ height: '42%'}}>
      <FlatList
        data={listasResumo}
        keyExtractor={(item) => item.cliente_nome}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.botaoCliente}
            onPress={() => abrirModal(item.cliente_nome)}>
            <View style={styles.infoBotaoCliente}>
              <Text style={styles.textoBotaoCliente}>{item.cliente_nome}</Text>
              <Text style={styles.totalBotaoCliente}>
                R$ {item.total.toFixed(2).replace('.', ',')}
              </Text>
            </View>
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <Text style={styles.textoVazio}>
            Nenhum cliente. Clique em '+' para criar.
          </Text>
        }
      />
      </View>

      <Text style={[styles.tituloPrincipal, {marginTop: 5}]}>Métricas</Text>
      {/*Grid dos cards*/}
      <View style={styles.gridCards}>
      {/*Total a receber*/}
        <View style={styles.cards}>
          <Text style={styles.tituloCards}>Total a receber</Text>
          <Image source={require('../assets/cifrao.png')}
            style={styles.iconCards} />
          <Text style={styles.infoCards}>
            R$ {totalFiado().toFixed(2).replace('.', ',')}
          </Text>
        </View>

        {/*Clientes devedores*/}
        <View style={styles.cards}>
          <Text style={styles.tituloCards}>Clientes devedores</Text>
          <Image source={require('../assets/devedores.png')}
            style={styles.iconCards}/>
          <Text style={styles.infoCards}>{totalClientes()}</Text>
        </View>
      </View>


      <TouchableOpacity style={styles.fab} onPress={() => abrirModal(null)}>
        <Text style={styles.fabTexto}>+</Text>
      </TouchableOpacity>

      {modalVisivel && (
        <Modal
          animationType="slide"
          transparent={true}
          visible={modalVisivel}
          onRequestClose={fecharModal}>
          <DetalhesDaListaModal
            clienteNome={clienteSelecionado}
            onClose={fecharModal}
          />
        </Modal>
      )}
    </View>
    </View>
  );
}

// Componente modal
const DetalhesDaListaModal = ({ clienteNome, onClose }) => {
  const [nomeCliente, setNomeCliente] = useState(clienteNome || '');
  const [itens, setItens] = useState([]);
  const [nomeProduto, setNomeProduto] = useState('');
  const [precoProduto, setPrecoProduto] = useState('');

  // Função para buscar itens e mostrar erros
  const fetchItens = async (nome) => {
    if (!nome) return;
    try {
      const response = await fetch(`${URL_API}/lista/${nome}`);
      if (!response.ok) throw new Error('Não foi possível buscar os itens.');
      const data = await response.json();
      setItens(data);
    } catch (error) {
      Alert.alert('Erro', error.message);
    }
  };

  useEffect(() => {
    if (clienteNome) {
      fetchItens(clienteNome);
    }
  }, [clienteNome]);

  // Adicionar produtos
  const handleAddProduto = async () => {
    if (nomeCliente.trim() === '') {
      Alert.alert('Atenção', 'O nome do cliente é obrigatório.');
      return;
    }
    if (nomeProduto.trim() === '' || precoProduto.trim() === '') return;
    const precoNumerico = parseFloat(precoProduto.replace(',', '.'));
    if (isNaN(precoNumerico)) return;

    try {
      const response = await fetch(`${URL_API}/item`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cliente_nome: nomeCliente,
          nome_produto: nomeProduto,
          preco: precoNumerico,
          data: new Date().toLocaleDateString('pt-BR'),
        }),
      });
      if (!response.ok) throw new Error('Erro ao salvar o item.');

      setNomeProduto('');
      setPrecoProduto('');
      fetchItens(nomeCliente);
    } catch (error) {
      Alert.alert('Erro', error.message);
    }
  };

  // Remover proutos
  const handleRemoveProduto = async (itemId) => {
    try {
      const response = await fetch(`${URL_API}/item/${itemId}`, {
        method: 'DELETE',
      });
      if (!response.ok) throw new Error('Erro ao remover o item.');
      fetchItens(nomeCliente); 
    } catch (error) {
      Alert.alert('Erro', error.message);
    }
  };

  const total = itens.reduce((soma, item) => soma + item.preco, 0);

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.modalContainer}>
      <View style={styles.modalContent}>
        {clienteNome ? (
          <Text style={styles.modalTitulo}>Lista de {clienteNome}</Text>
        ) : (
          <TextInput
            style={styles.clientInput}
            placeholder="Digite o nome do novo cliente"
            value={nomeCliente}
            onChangeText={setNomeCliente}
          />
        )}

        <View style={styles.formProduto}>
          <TextInput
            style={styles.inputProduto}
            placeholder="Produto"
            value={nomeProduto}
            onChangeText={setNomeProduto}
          />
          <TextInput
            style={styles.inputPreco}
            placeholder="Preço"
            value={precoProduto}
            onChangeText={setPrecoProduto}
            keyboardType="numeric"
          />
          <TouchableOpacity
            style={styles.botaoAddProduto}
            onPress={handleAddProduto}>
            <Text style={styles.fabTexto}>+</Text>
          </TouchableOpacity>
        </View>

        {console.log('Itens recebidos:', itens)}

        <FlatList
          data={itens}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <View style={styles.itemProduto}>
              <View>
                <Text style={styles.nomeItemProduto}>{item.nome}</Text>
                <Text style={styles.dataItemProduto}>Data: {item.data}</Text>
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Text style={styles.precoItemProduto}>
                  R$ {item.preco.toFixed(2).replace('.', ',')}
                </Text>
                {/* --- BOTÃO DE REMOVER ADICIONADO --- */}
                <TouchableOpacity
                  onPress={() => handleRemoveProduto(item.id)}
                  style={styles.removeButton}>
                  <Text style={styles.removeButtonText}>X</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
          ListEmptyComponent={
            <Text style={styles.textoVazio}>Nenhum produto na lista.</Text>
          }
        />

        <Text style={styles.totalTexto}>
          Total: R$ {total.toFixed(2).replace('.', ',')}
        </Text>
        <TouchableOpacity style={styles.botaoFechar} onPress={onClose}>
          <Text style={styles.textoBotaoFechar}>Fechar</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
};


const styles = StyleSheet.create({
  container: { 
    flex: 0, 
    backgroundColor: '#f0f2f5', 
    height: '90%' 
    },
  tituloPrincipal: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginTop: '8%',
    color: '#333',
  },
  botaoCliente: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 10,
    marginHorizontal: 20,
    marginTop: 15,
    elevation: 2,
  },
  infoBotaoCliente: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  textoBotaoCliente: { 
    fontSize: 18, 
    color: '#333' 
  },
  totalBotaoCliente: { 
    fontSize: 18, 
    fontWeight: 'bold', 
    color: '#e74c3c' 
  },
  textoVazio: {
    textAlign: 'center',
    marginTop: 30,
    fontSize: 16,
    color: '#888',
  },
  fab: {
    position: 'absolute',
    right: 30,
    bottom: 30,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#145FF5',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
  },
  fabTexto: { 
    color: '#fff', 
    fontSize: 30 
    },

  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalContent: {
    width: '90%',
    maxHeight: '80%',
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 20,
    elevation: 10,
  },
  modalTitulo: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 15,
    textAlign: 'center',
  },
  clientInput: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 12,
    marginBottom: 15,
    fontSize: 18,
    textAlign: 'center',
  },
  formProduto: {
    flexDirection: 'row',
    marginBottom: 15,
  },
  inputProduto: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 10,
  },
  inputPreco: {
    width: 80,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 10,
    marginLeft: 10,
    textAlign: 'center',
  },
  botaoAddProduto: {
    backgroundColor: '#145FF5',
    width: 45,
    height: 45,
    borderRadius: 22.5,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 10,
  },
  itemProduto: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  nomeItemProduto: { 
    fontSize: 16 
  },
  dataItemProduto: { 
    fontSize: 12, 
    color: '#888' 
  },
  precoItemProduto: { 
    fontSize: 16, 
    fontWeight: 'bold', 
    marginHorizontal: 10 
  },
  removeButton: {
    backgroundColor: '#e74c3c',
    borderRadius: 15,
    width: 30,
    height: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 10,
  },
  removeButtonText: { 
    color: '#fff', 
    fontSize: 14, 
    fontWeight: 'bold' 
  },
  totalTexto: {
    textAlign: 'right',
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 15,
    color: '#e74c3c',
  },
  botaoFechar: { 
    marginTop: 10, 
    padding: 10, 
    alignItems: 'center' 
  },
  textoBotaoFechar: { 
    color: '#145FF5', 
    fontSize: 16 
  },
  gridCards: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  cards: {
    backgroundColor: '#fff',
    borderRadius: 10,
    width: '45%',
    height: 131,
    marginHorizontal: 9,
    marginVertical: 16,
  },
  tituloCards: {
    fontSize: 14,
    color: '#808080',
    marginTop: 8,
    marginLeft: 16,
  },
   iconCards:{
    width: 16,
    height: 16,
    position: 'absolute',
    top: 8,
    right: 12,
  },
  infoCards: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#000000',
    marginLeft: 18,
    marginTop: 18, 
  },
});
