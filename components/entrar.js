import React, { useState } from 'react';
import {View, Image, Text, TextInput, StyleSheet, TouchableOpacity, ScrollView, Alert} from 'react-native';
import HeaderEntrar from './headerLogin'; 
import AsyncStorage from '@react-native-async-storage/async-storage';


// IP do servidor
const IP_DO_SEU_RASPBERRY_PI = "192.168.100.121"; 
const URL_LOGIN = `http://${IP_DO_SEU_RASPBERRY_PI}:5000/login`;


/*Função Entrar*/
export default function Entrar( {navigation} ) {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');

  //Função chamada pelo botão Entrar
  const handleLogin = async () => {
    // Verifica se os campos estão preenchidos
    if (!email || !senha) {
      Alert.alert('Erro', 'Por favor, preencha o email e a senha.');
      return;
    }

    // Manda os dados para o servidor
    try {
      const resposta = await fetch(URL_LOGIN, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, senha }),
      });

      const dadosResposta = await resposta.json();

      // Resposta do servidor
      if (resposta.ok) {
        Alert.alert('Login bem-sucedido!', `Bem-vindo de volta, ${dadosResposta.usuario.nome}!`);
        
        await AsyncStorage.setItem('usuario', JSON.stringify(dadosResposta.usuario));

        navigation.navigate('Home'); 
      } else {
        Alert.alert('Erro no Login', dadosResposta.erro);
      }
    } catch (erro) {
      console.error(erro);
      Alert.alert('Erro de Conexão', 'Não foi possível se conectar ao servidor. Verifique o IP e a rede Wi-Fi.');
    }
  };
  
  return (
    <ScrollView style={styles.container}>
    
    { <HeaderEntrar activeScreen="Entrar"/> }

      {/*Input de email*/}
      <View>
        <Text style={styles.loginTittle}>Email</Text>
        <View style={styles.emailContainer}>
          { <Image
            source={require('../assets/email.png')}
            style={styles.iconLogin}
          /> }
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
        <Text style={styles.loginTittle}>Senha</Text>
        <View style={styles.emailContainer}>
          { <Image
            source={require('../assets/Senha.png')}
            style={styles.iconLoginSenha}
          /> }
          <TextInput 
            placeholder="*****" 
            style={styles.loginImput}
            value={senha}
            onChangeText={setSenha}
            secureTextEntry
          />
        </View>
      </View>

      {/*botão de entrar*/}
      <TouchableOpacity 
        style={styles.entrarBot}
        onPress={handleLogin}
      >
        <Text style={styles.entrarBotText}>Entrar</Text>
      </TouchableOpacity>
      
      {/* Link para a tela de cadastro */}
      <TouchableOpacity style={styles.linkBot} onPress={() => navigation.navigate('Cadastrar')}>
        <Text style={styles.linkBotText}>Não tem uma conta? Cadastre-se</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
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
  },
  iconLoginSenha: {
    height: 24,
    width: 24,
  },
  loginImput: {
    marginLeft: 10,
    height: 50,
    width: '100%',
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
    marginBottom: 20,
  },
  entrarBotText: {
    color: '#ffffff',
    fontSize: 24,
    fontWeight: 'bold',
  },
  linkBot: {
    alignSelf: 'center',
  },
  linkBotText: {
    color: '#3C73EF',
    fontSize: 16,
  },
});