// App.js
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';

import CadastroPacienteScreen from './screens/CadastroPacienteScreen';
import ListaPacientesScreen from './screens/ListaPacientesScreen';

const Stack = createNativeStackNavigator();

export default function App() {
    return (
        <NavigationContainer>
            <Stack.Navigator initialRouteName="Cadastro Paciente">
                <Stack.Screen
                    name="Cadastro Paciente"
                    component={CadastroPacienteScreen}
                    options={{
                        headerStyle: {
                            backgroundColor: '#007bff',
                        },
                        headerTintColor: '#fff',
                        headerTitleStyle: {
                            fontWeight: 'bold',
                        },
                    }}
                />
                <Stack.Screen
                    name="Lista Pacientes"
                    component={ListaPacientesScreen}
                    options={{
                        headerStyle: {
                            backgroundColor: '#007bff',
                        },
                        headerTintColor: '#fff',
                        headerTitleStyle: {
                            fontWeight: 'bold',
                        },
                    }}
                />
            </Stack.Navigator>
            <StatusBar style="auto" />
        </NavigationContainer>
    );
}