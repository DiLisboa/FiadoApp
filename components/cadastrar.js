import React, { useState } from 'react';
import {View, Image, Text, TextInput, StyleSheet, TouchableOpacity, ScrollView, Alert} from 'react-native';
import HeaderEntrar from './headerLogin';


// IP do servidor
const IP_DO_SEU_COMPUTADOR = '192.168.100.121';
const URL_CADASTRO = `http://${IP_DO_SEU_COMPUTADOR}:5000/cadastro`;


/*Função cadastrar */
export default function Cadastrar({ navigation }) {
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');

  //Função chamada pelo botão Cadastrar
  const handleCadastro = async () => {
    // Verifica se os campos estão preenchidos
    if (!nome || !email || !senha || !confirmarSenha) {
      Alert.alert('Erro', 'Por favor, preencha todos os campos.');
      return;
    }
    // Verifica se as senhas são iguais
    if (senha !== confirmarSenha) {
      Alert.alert('Erro', 'As senhas não coincidem.');
      return;
    }

    // Post dos dados
    try {
      const resposta = await fetch(URL_CADASTRO, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          nome: nome,
          email: email,
          senha: senha,
        }),
      });

      const dadosResposta = await resposta.json();

      // Resposta do servidor
      if (resposta.status === 201) {
        Alert.alert('Sucesso!', dadosResposta.mensagem);
        // Limpa os campos e retorna o login
        setNome('');
        setEmail('');
        setSenha('');
        setConfirmarSenha('');
        navigation.navigate('Entrar');
      } else {
        Alert.alert('Erro no Cadastro', dadosResposta.erro);
      }

    } catch (erro) {
      console.error('Erro na requisição:', erro);
      Alert.alert('Erro de Conexão', 'Não foi possível se conectar ao servidor. Verifique o IP e se o servidor está rodando.');
    }
  };


  return(
    <ScrollView style={styles.container}>
    
    {/*Cabeçalho*/}
    {<HeaderEntrar activeScreen="Cadastrar"/> }

    {/*Input de nome*/}
    <View>
        <Text style={styles.loginTittle}>Nome *</Text>
        <View style={styles.emailContainer}>
        
          <Image source={require('../assets/usuario.png')} 
                 style={styles.iconLogin}/>
        
          <TextInput
            placeholder="Seu nome completo"
            style={styles.loginImput}
            value={nome}
            onChangeText={setNome} 
          />
        </View>
      </View>

    {/*Input de email*/}
      <View>
        <Text style={styles.loginTittle}>Email *</Text>
        <View style={styles.emailContainer}>
        
          <Image source={require('../assets/email.png')}
                 style={styles.iconLogin}/>
        
          <TextInput
            placeholder="Seu email"
            style={styles.loginImput}
            value={email}
            onChangeText={setEmail} 
            keyboardType="email-address"
            autoCapitalize="none"
          />
        </View>
      </View>


    {/*Input de senha*/}
        <View>
        <Text style={styles.loginTittle}>Senha *</Text>
        <View style={styles.emailContainer}>
        
          <Image source={require('../assets/Senha.png')}
                 style={styles.iconLoginSenha}/>
        
          <TextInput
            placeholder="*****"
            style={styles.loginImput}
            value={senha}
            onChangeText={setSenha} 
            secureTextEntry 
          />
        </View>
      </View>

    {/*Input de confirmação de senha*/}
      <View>
        <Text style={styles.loginTittle}>Confirmar senha *</Text>
        <View style={styles.emailContainer}>
        
          <Image source={require('../assets/Senha.png')}
                 style={styles.iconLoginSenha}/>
        
          <TextInput
            placeholder="*****"
            style={styles.loginImput}
            value={confirmarSenha}
            onChangeText={setConfirmarSenha} 
            secureTextEntry
          />
        </View>
      </View>

    {/* Botão de cadastrar */}
      <TouchableOpacity style={styles.entrarBot} onPress={handleCadastro}>
          <Text style={styles.entrarBotText}>Cadastrar</Text>
      </TouchableOpacity>

    {/* Botão para voltar ao Login */}
      <TouchableOpacity style={styles.voltarBot} onPress={() => navigation.navigate('Entrar')}>
          <Text style={styles.voltarBotText}>Já tem uma conta? Entre aqui</Text>
      </TouchableOpacity>

    </ScrollView>
  )
}


const styles = StyleSheet.create({
  container:{
    flex: 1, 
    paddingVertical: 20, 
  },

  loginTittle: {
    fontSize: 24,
    marginTop: 20,
    marginLeft: '17%',
  },
  emailContainer: {
    flexDirection: 'row',
    backgroundColor: '#EEEEEECC',
    width: 275,
    height: 52,
    marginTop: 5,
    marginLeft: '17%',
    borderRadius: 10,
    alignItems: 'center',
    paddingHorizontal: 15,
  },
  iconLogin: {
    height: 24,
    width: 24,
    marginRight: 10,
  },
  iconLoginSenha: {
    height: 24,
    width: 24,
    marginRight: 10,
  },
  loginImput: {
      flex: 1,
      height: 50,
  },
  entrarBot: {
    backgroundColor: '#3C73EF',
    height: 42,
    width: 146,
    alignSelf: 'center', 
    marginTop: 100,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15, 
  },
  entrarBotText: {
    color: '#ffffff',
    fontSize: 24,
    fontWeight: 'bold',
  },
  voltarBot: {
    alignSelf: 'center',
    marginBottom: 30,
  },
  voltarBotText: {
    color: '#3C73EF',
    fontSize: 16,
  }
})

