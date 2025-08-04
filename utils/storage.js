// utils/storage.js
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@pacientes';

export const getPacientes = async () => {
    try {
        const jsonValue = await AsyncStorage.getItem(STORAGE_KEY);
        return jsonValue != null ? JSON.parse(jsonValue) : [];
    } catch (e) {
        console.error("Erro ao carregar pacientes:", e);
        return [];
    }
};

export const adicionarPaciente = async (paciente) => {
    try {
        const pacientes = await getPacientes();
        pacientes.push(paciente);
        const jsonValue = JSON.stringify(pacientes);
        await AsyncStorage.setItem(STORAGE_KEY, jsonValue);
    } catch (e) {
        console.error("Erro ao adicionar paciente:", e);
    }
};

export const excluirPaciente = async (id) => {
    try {
        const pacientes = await getPacientes();
        const pacientesAtualizados = pacientes.filter(p => p.id !== id);
        const jsonValue = JSON.stringify(pacientesAtualizados);
        await AsyncStorage.setItem(STORAGE_KEY, jsonValue);
    } catch (e) {
        console.error("Erro ao excluir paciente:", e);
    }
};

export const editarPaciente = async (id, dadosAtualizados) => {
    try {
        const pacientes = await getPacientes();
        const pacienteIndex = pacientes.findIndex(p => p.id === id);

        if (pacienteIndex > -1) {
            const peso = dadosAtualizados.peso;
            const altura = dadosAtualizados.altura;
            const imc = calcularIMC(peso, altura);
            const classificacao = classificarIMC(imc);

            const pacienteAtualizado = {
                ...pacientes[pacienteIndex],
                ...dadosAtualizados,
                imc: imc ? imc.toFixed(2) : 'N/A',
                classificacao: classificacao,
            };

            pacientes[pacienteIndex] = pacienteAtualizado;
            const jsonValue = JSON.stringify(pacientes);
            await AsyncStorage.setItem(STORAGE_KEY, jsonValue);
        }
    } catch (e) {
        console.error("Erro ao editar paciente:", e);
    }
};

export const calcularIMC = (peso, altura) => {
    if (!peso || !altura || altura === 0) return null;
    return peso / (altura * altura);
};

export const classificarIMC = (imc) => {
    if (imc === null) return 'N/A';
    if (imc < 18.5) return 'Abaixo do peso';
    if (imc >= 18.5 && imc <= 24.9) return 'Peso normal';
    if (imc >= 25 && imc <= 29.9) return 'Sobrepeso';
    if (imc >= 30 && imc <= 34.9) return 'Obesidade grau I';
    if (imc >= 35 && imc <= 39.9) return 'Obesidade grau II';
    return 'Obesidade grau III';
};

export const clearStorage = async () => {
    try {
        await AsyncStorage.clear();
        console.log('AsyncStorage limpo com sucesso.');
    } catch (e) {
        console.error("Erro ao limpar AsyncStorage:", e);
    }
};