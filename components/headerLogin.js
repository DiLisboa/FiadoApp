import React, { useRef, useEffect, useState, useCallback } from 'react';
import { View, Image, Text, StyleSheet, TouchableOpacity, Animated} from 'react-native';
import { useNavigation, useRoute, useFocusEffect} from '@react-navigation/native';

{/*Tamanho do container dos botões*/}
const tabWidth = 130;


export default function HeaderEntrar() {
  {/*criação de variaveis*/}
  const navigation = useNavigation();
  const route = useRoute();

  const translateX = useRef(new Animated.Value(0)).current;

  // 0 = Entrar, 1 = Cadastrar
  const initialIndex = route?.name === 'Cadastrar' ? 1 : 0;
  const [active, setActive] = useState(initialIndex);

  const pendingNavRef = useRef(null);

{/*Atualiza os botões*/}
  useFocusEffect(
    useCallback(() => {
      const idx = route?.name === 'Cadastrar' ? 1 : 0;
      setActive(idx);
      translateX.setValue(idx * tabWidth);
    }, [route?.name, translateX])
  );

{/*Animação*/}
  useEffect(() => {
    Animated.timing(translateX, {
      toValue: active * tabWidth,
      duration: 260,
      useNativeDriver: true,
    }).start(() => {
      if (pendingNavRef.current) {
        const dest = pendingNavRef.current;
        pendingNavRef.current = null;
        navigation.navigate(dest);
      }
    });
  }, [active, translateX, navigation]);

{/*Salva a tela pendente*/}
  const handlePress = (screen, index) => {
    pendingNavRef.current = screen;
    setActive(index);
  };

  return (
    <View>

    {/*icone*/}
      <View style={styles.icon}>
        <Image
          source={require('../assets/Icone.png')}
          style={{ width: 50, height: 50 }}
        />
      </View>

    {/*Titulo e subtitulo*/}
      <Text style={styles.titulo}>FiadoApp</Text>
      <Text style={styles.subtitulo}>Faça seu login ou crie a sua conta pra começar</Text>

    {/*Container dos botões de login*/}
      <View style={styles.loginContainer}>
        <Animated.View
          style={[
            styles.indicador,
            { transform: [{ translateX }] },
          ]}
        />

    {/*Botão de entrar*/}
        <TouchableOpacity
          style={styles.button}
          onPress={() => handlePress('Entrar', 0)}
        >
          <Text style={[styles.buttonText, active === 0]}>
            Entrar
          </Text>
        </TouchableOpacity>

    {/*botão de cadastrar*/}
        <TouchableOpacity
          style={styles.button}
          onPress={() => handlePress('Cadastrar', 1)}
        >
          <Text style={[styles.buttonText, active === 1]}>
            Cadastrar
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  icon: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 68,
    height: 60,
    display: 'flex',
    backgroundColor: '#3C73EF',
    borderRadius: 15,
    marginTop: '30%',
    marginLeft: '42%',
  },
  titulo: {
    fontWeight: "800",
    fontSize: 24,
    marginLeft: '37%',
    marginTop: 20,
  },
  subtitulo: {
    fontWeight: "400",
    fontSize: 15,
    marginLeft: '10%',
    marginTop: 10,
    color: '#808080',
  },
  loginContainer: {
    flexDirection: 'row',
    backgroundColor: '#D9D9D9',
    borderRadius: 10,
    height: 52,
    width: 275,
    marginLeft: '17%',
    marginTop: 70,
    overflow: "hidden",
    position: "relative",
    marginBottom: 30,
  },
  button: {
    height: 52,
    width: 130,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1, 
  },
  buttonText: {
    color: '#000000',
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 10,
  },
  
  indicador: {
    position: "absolute",
    height: 42,
    width: 135,
    backgroundColor: "#ffffff",
    borderRadius: 10,
    top: 5,
    left: 5,
    zIndex: 0,
  },
});
