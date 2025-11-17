import React, { useEffect } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Checa se o usuário esta logdo
export default function CheckLogin({ navigation }) {
  useEffect(() => {
    const checarUsuario = async () => {
      try {
        const usuario = await AsyncStorage.getItem('usuario');
        if (usuario) {
          navigation.replace('Home'); 
        } else {
          navigation.replace('Entrar'); 
        }
      } catch (error) {
        console.log('Erro ao checar usuário', error);
        navigation.replace('Entrar');
      }
    };
    checarUsuario();
  }, []);

//retorna um indicador de carregamento
  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color="#145FF5" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center' },
});
