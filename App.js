import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Entrar from './components/entrar';
import Cadastrar from './components/cadastrar';
import Home from './components/home';
import CheckLogin from './components/checkLogin';

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="checkLogin">
        <Stack.Screen 
          name="Entrar" 
          component={Entrar} 
          options={{ headerShown: false,
          animation: 'fade' }}
        />
        <Stack.Screen 
          name="Cadastrar" 
          component={Cadastrar} 
          options={{ headerShown: false ,
           animation: 'fade'}}
        />
        <Stack.Screen
          name="Home"
          component={Home}
          options={{ headerShown: false,
            animation: 'slide_from_right'}}
        />
        <Stack.Screen
          name="checkLogin"
          component={CheckLogin}
          options={{ headerShown: false}}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
