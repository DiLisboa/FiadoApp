import { View , Alert, Text, TouchableOpacity, Button, StyleSheet, Image } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

 /*Função de logout*/
const handleLogout = async (navigation) => {
  await AsyncStorage.removeItem('usuario');
  Alert.alert('Logout', 'Você saiu da conta.');
  navigation.replace('Entrar');
};

export default function HearderHome({ navigation }) {
  return(
    <View style={styles.container}>

    {/*Imagem do header*/}
      <View style={styles.icon}>
        <Image
          source={require('../assets/Icone.png')}
          style={{ width: 30, height: 30 }}
        />
      </View>

    {/*Título do header*/}
      <View>
        <Text style={styles.tituloPrincipal}>FiadoApp</Text>
      </View>

    {/*Botão de logout*/}
      <TouchableOpacity 
        style={styles.logoutbutton}
        onPress={() => handleLogout(navigation)}>
        <Text style={styles.logoutTexto}>Sair</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 0, 
    flexDirection: 'row',
    backgroundColor: '#f0f2f5', 
    },
  tituloPrincipal: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginTop: '31%',
    marginLeft: '2%',
    color: '#333',
  },
  logoutbutton:{
    marginTop: '10%',
    backgroundColor: '#145FF5',
    borderRadius: 15,
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginLeft: '30%',
  },
  logoutTexto:{
    fontSize: 20,
    color: 'white',
    fontWeight: 'bolder',

  },
   icon: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 48,
    height: 40,
    backgroundColor: '#3C73EF',
    borderRadius: 15,
    marginTop: '10%',
    marginLeft: '2%',
  },
});